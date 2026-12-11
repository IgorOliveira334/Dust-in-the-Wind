import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

interface AccessTokenPayload {
  sub: string;
  role: "USER" | "ADMIN";
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const authorization = req.header("authorization");
  const [scheme, token] = authorization?.split(" ") ?? [];

  if (scheme !== "Bearer" || !token) {
    res.status(401).json({ message: "Autenticação necessária." });
    return;
  }

  try {
    const payload = jwt.verify(token, env.JWT_SECRET) as AccessTokenPayload;
    if (!payload.sub || !["USER", "ADMIN"].includes(payload.role)) {
      res.status(401).json({ message: "Token inválido." });
      return;
    }

    req.authUser = { id: payload.sub, role: payload.role };
    next();
  } catch {
    res.status(401).json({ message: "Token inválido ou expirado." });
  }
}
