import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { createHash, randomBytes } from "node:crypto";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { env } from "../config/env.js";
import { passwordFingerprint, requireAuth } from "../middleware/auth.middleware.js";

export const authRouter = Router();

const authAttemptLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: {
    message: "Muitas tentativas. Aguarde alguns minutos e tente novamente."
  }
});

const passwordResetLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    message: "Muitas solicitações de recuperação. Tente novamente mais tarde."
  }
});

const passwordSchema = z.string().min(12).refine(
  (value) => Buffer.byteLength(value, "utf8") <= 72,
  "A senha deve ter no máximo 72 bytes em UTF-8."
);

const loginPasswordSchema = z.string().min(1).refine(
  (value) => Buffer.byteLength(value, "utf8") <= 72,
  "A senha informada é inválida."
);

const registerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(255).transform((value) => value.toLowerCase()),
  password: passwordSchema
});

const loginSchema = z.object({
  email: z.string().trim().email().max(255).transform((value) => value.toLowerCase()),
  password: loginPasswordSchema
});

const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  currentPassword: loginPasswordSchema.optional(),
  newPassword: passwordSchema.optional()
}).refine(
  (data) => data.name !== undefined || data.newPassword !== undefined,
  { message: "Informe algum dado para atualizar." }
).refine(
  (data) => (data.newPassword !== undefined) === (data.currentPassword !== undefined),
  { message: "Informe a senha atual e a nova senha." }
);

const forgotPasswordSchema = z.object({
  email: z.string().trim().email().max(255).transform((value) => value.toLowerCase())
});

const resetPasswordSchema = z.object({
  token: z.string().regex(/^[a-f0-9]{64}$/i),
  password: passwordSchema
});

// Hash fictício usado quando o e-mail não existe, para que o tempo de resposta
// do login seja parecido nos dois casos e não revele quais e-mails têm conta.
const DUMMY_PASSWORD_HASH = bcrypt.hashSync("senha-ficticia-para-igualar-tempo", 12);

function createAccessToken(user: {
  id: string;
  role: "USER" | "ADMIN";
  passwordHash: string;
}) {
  return jwt.sign(
    { role: user.role, pwd: passwordFingerprint(user.passwordHash) },
    env.JWT_SECRET,
    { subject: user.id, expiresIn: "1h", issuer: "dust-in-the-wind-api" }
  );
}

function publicUser(user: { id: string; name: string; email: string; role: "USER" | "ADMIN"; createdAt: Date }) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt
  };
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character] ?? character);
}

authRouter.post("/register", authAttemptLimiter, async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({
      message: "Dados inválidos.",
      errors: parsed.error.flatten().fieldErrors
    });
    return;
  }

  const { name, email, password } = parsed.data;
  const passwordHash = await bcrypt.hash(password, 12);

  try {
    const user = await prisma.user.create({
      data: { name, email, passwordHash }
    });

    res.status(201).json({
      message: "Conta criada com sucesso.",
      user: publicUser(user),
      token: createAccessToken(user)
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      res.status(409).json({
        message: "Não foi possível criar a conta com esses dados."
      });
      return;
    }

    throw error;
  }
});

authRouter.post("/login", authAttemptLimiter, async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({
      message: "Informe um e-mail e uma senha válidos."
    });
    return;
  }

  const { email, password } = parsed.data;
  const user = await prisma.user.findUnique({ where: { email } });

  const passwordMatches = await bcrypt.compare(
    password,
    user?.passwordHash ?? DUMMY_PASSWORD_HASH
  );

  if (!user || !passwordMatches) {
    res.status(401).json({
      message: "E-mail ou senha incorretos."
    });
    return;
  }

  res.json({
    message: "Login realizado com sucesso.",
    user: publicUser(user),
    token: createAccessToken(user)
  });
});

authRouter.post("/forgot-password", passwordResetLimiter, async (req, res) => {
  const parsed = forgotPasswordSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({ message: "Informe um e-mail válido." });
    return;
  }

  if (!env.RESEND_API_KEY || !env.RESEND_FROM) {
    res.status(503).json({
      message: "A recuperação de senha ainda não foi configurada no servidor."
    });
    return;
  }

  const user = await prisma.user.findUnique({
    where: { email: parsed.data.email },
    select: { id: true, name: true, email: true }
  });

  // A mesma resposta é usada para contas existentes e inexistentes.
  if (!user) {
    res.json({
      message: "Se o e-mail estiver cadastrado, você receberá instruções para redefinir a senha."
    });
    return;
  }

  const rawToken = randomBytes(32).toString("hex");
  const tokenHash = createHash("sha256").update(rawToken).digest("hex");
  const expiresAt = new Date(Date.now() + 30 * 60 * 1000);

  // Limpa tokens expirados e atualiza atomicamente o token único do usuário.
  // A restrição UNIQUE em user_id impede duplicatas sob requisições concorrentes.
  await prisma.passwordResetToken.deleteMany({
    where: { expiresAt: { lt: new Date() } }
  });
  await prisma.passwordResetToken.upsert({
    where: { userId: user.id },
    create: { userId: user.id, tokenHash, expiresAt },
    update: { tokenHash, expiresAt, createdAt: new Date() }
  });

  const resetUrl = new URL("/recover", env.APP_BASE_URL);
  resetUrl.searchParams.set("token", rawToken);

  try {
    const emailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from: env.RESEND_FROM,
        to: [user.email],
        subject: "Redefinição de senha — Dust in the Wind",
        html: `<p>Olá, ${escapeHtml(user.name)}.</p><p>Recebemos uma solicitação para redefinir a senha da sua conta.</p><p><a href="${escapeHtml(resetUrl.toString())}">Redefinir minha senha</a></p><p>O link expira em 30 minutos. Se você não solicitou esta alteração, ignore esta mensagem.</p>`
      }),
      signal: AbortSignal.timeout(10_000)
    });

    if (!emailResponse.ok) {
      console.error("Resend respondeu com status:", emailResponse.status);
      await prisma.passwordResetToken.deleteMany({ where: { tokenHash } });
      res.status(502).json({
        message: "Não foi possível enviar o e-mail de recuperação agora."
      });
      return;
    }
  } catch (error) {
    await prisma.passwordResetToken.deleteMany({ where: { userId: user.id } });
    console.error(
      "Falha ao enviar e-mail de recuperação:",
      error instanceof Error ? error.message : "Erro desconhecido"
    );
    res.status(502).json({
      message: "Não foi possível enviar o e-mail de recuperação agora."
    });
    return;
  }

  res.json({
    message: "Se o e-mail estiver cadastrado, você receberá instruções para redefinir a senha."
  });
});

authRouter.post("/reset-password", passwordResetLimiter, async (req, res) => {
  const parsed = resetPasswordSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({ message: "Dados inválidos para redefinir a senha." });
    return;
  }

  const tokenHash = createHash("sha256").update(parsed.data.token).digest("hex");
  const resetRecord = await prisma.passwordResetToken.findFirst({
    where: { tokenHash, expiresAt: { gt: new Date() } },
    select: { id: true, userId: true }
  });

  if (!resetRecord) {
    res.status(400).json({
      message: "O link de recuperação é inválido ou expirou. Solicite outro."
    });
    return;
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 12);

  // Consome o token dentro da mesma transação que altera a senha.
  // deleteMany é condicional e atômico: somente uma requisição concorrente
  // consegue remover o token ainda válido e prosseguir com a redefinição.
  const resetCompleted = await prisma.$transaction(async (tx) => {
    const consumed = await tx.passwordResetToken.deleteMany({
      where: {
        id: resetRecord.id,
        expiresAt: { gt: new Date() }
      }
    });

    if (consumed.count !== 1) return false;

    await tx.user.update({
      where: { id: resetRecord.userId },
      data: { passwordHash }
    });

    await tx.passwordResetToken.deleteMany({
      where: { userId: resetRecord.userId }
    });

    return true;
  });

  if (!resetCompleted) {
    res.status(400).json({
      message: "O link de recuperação é inválido ou expirou. Solicite outro."
    });
    return;
  }

  res.json({ message: "Senha redefinida com sucesso. Faça login novamente." });
});

authRouter.get("/me", requireAuth, async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.authUser!.id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true
    }
  });

  if (!user) {
    res.status(404).json({ message: "Usuário não encontrado." });
    return;
  }

  res.json({ user });
});

authRouter.patch("/me", requireAuth, async (req, res) => {
  const parsed = updateProfileSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({
      message: "Dados inválidos.",
      errors: parsed.error.flatten().fieldErrors
    });
    return;
  }

  const user = await prisma.user.findUnique({
    where: { id: req.authUser!.id }
  });

  if (!user) {
    res.status(404).json({ message: "Usuário não encontrado." });
    return;
  }

  const { name, currentPassword, newPassword } = parsed.data;
  const updateData: { name?: string; passwordHash?: string } = {};

  if (name !== undefined) updateData.name = name;

  if (currentPassword && newPassword) {
    const passwordMatches = await bcrypt.compare(currentPassword, user.passwordHash);

    if (!passwordMatches) {
      res.status(401).json({ message: "A senha atual está incorreta." });
      return;
    }

    updateData.passwordHash = await bcrypt.hash(newPassword, 12);
  }

  const updatedUser = await prisma.user.update({
    where: { id: user.id },
    data: updateData,
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true
    }
  });

  // Trocar a senha invalida os tokens antigos; devolve um novo para esta sessão.
  const newToken = updateData.passwordHash
    ? createAccessToken({
        id: updatedUser.id,
        role: updatedUser.role,
        passwordHash: updateData.passwordHash
      })
    : undefined;

  res.json({
    message: "Perfil atualizado com sucesso.",
    user: updatedUser,
    ...(newToken ? { token: newToken } : {})
  });
});
