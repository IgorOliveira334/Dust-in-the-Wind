
import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { env } from "../config/env.js";
import { requireAuth } from "../middleware/auth.middleware.js";

export const authRouter = Router();

const registerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(255).transform((value) => value.toLowerCase()),
  password: z.string().min(12).max(72)
});

const loginSchema = z.object({
  email: z.string().trim().email().max(255).transform((value) => value.toLowerCase()),
  password: z.string().min(1).max(72)
});

const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  currentPassword: z.string().min(1).max(72).optional(),
  newPassword: z.string().min(12).max(72).optional()
}).refine(
  (data) => data.name !== undefined || data.newPassword !== undefined,
  { message: "Informe algum dado para atualizar." }
).refine(
  (data) => (data.newPassword !== undefined) === (data.currentPassword !== undefined),
  { message: "Informe a senha atual e a nova senha." }
);

function createAccessToken(user: { id: string; role: "USER" | "ADMIN" }) {
  return jwt.sign(
    { role: user.role },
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

authRouter.post("/register", async (req, res) => {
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

authRouter.post("/login", async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({
      message: "Informe um e-mail e uma senha válidos."
    });
    return;
  }

  const { email, password } = parsed.data;
  const user = await prisma.user.findUnique({ where: { email } });

  const passwordMatches = user
    ? await bcrypt.compare(password, user.passwordHash)
    : false;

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
    res.status(404).json({
      message: "Usuário não encontrado."
    });
    return;
  }

  res.json({ user });
});

// Atualização permanente do perfil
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
    res.status(404).json({
      message: "Usuário não encontrado."
    });
    return;
  }

  const { name, currentPassword, newPassword } = parsed.data;

  const updateData: {
    name?: string;
    passwordHash?: string;
  } = {};

  if (name !== undefined) {
    updateData.name = name;
  }

  if (currentPassword && newPassword) {
    const passwordMatches = await bcrypt.compare(
      currentPassword,
      user.passwordHash
    );

    if (!passwordMatches) {
      res.status(401).json({
        message: "A senha atual está incorreta."
      });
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

  res.json({
    message: "Perfil atualizado com sucesso.",
    user: updatedUser
  });
});
