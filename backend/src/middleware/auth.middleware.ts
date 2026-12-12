import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { prisma } from "../lib/prisma.js";
import { passwordFingerprint } from "../lib/password-fingerprint.js";

export { passwordFingerprint } from "../lib/password-fingerprint.js";

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  const authorization = req.header("authorization");
  const [scheme, token, extra] = authorization?.trim().split(/\s+/) ?? [];

  if (scheme !== "Bearer" || !token || extra) {
    res.status(401).json({ message: "Autenticação necessária." });
    return;
  }

  let payload: jwt.JwtPayload;

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET, {
      issuer: "dust-in-the-wind-api",
      algorithms: ["HS256"]
    });

    if (typeof decoded === "string") {
      res.status(401).json({ message: "Token inválido." });
      return;
    }

    payload = decoded;
  } catch {
    res.status(401).json({ message: "Token inválido ou expirado." });
    return;
  }

  if (typeof payload.sub !== "string" || typeof payload.pwd !== "string") {
    res.status(401).json({ message: "Token inválido." });
    return;
  }

  // Confere no banco: o usuário ainda existe, a senha não mudou e o papel
  // (USER/ADMIN) vale o que está salvo hoje, e não o que estava no token.
  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
    select: { id: true, role: true, passwordHash: true }
  });

  if (!user || passwordFingerprint(user.passwordHash) !== payload.pwd) {
    res.status(401).json({ message: "Sessão expirada. Faça login novamente." });
    return;
  }

  req.authUser = { id: user.id, role: user.role };
  next();
}
