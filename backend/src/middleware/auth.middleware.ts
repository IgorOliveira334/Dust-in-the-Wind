import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const authorization = req.header("authorization");
  const [scheme, token, extra] = authorization?.trim().split(/\s+/) ?? [];

  if (scheme !== "Bearer" || !token || extra) {
    res.status(401).json({ message: "Autenticação necessária." });
    return;
  }

  try {
    const payload = jwt.verify(token, env.JWT_SECRET, {
      issuer: "dust-in-the-wind-api",
      algorithms: ["HS256"]
    });

    if (
      typeof payload === "string" ||
      typeof payload.sub !== "string" ||
      !["USER", "ADMIN"].includes(String(payload.role))
    ) {
      res.status(401).json({ message: "Token inválido." });
      return;
    }

    req.authUser = {
      id: payload.sub,
      role: payload.role as "USER" | "ADMIN"
    };
    next();
  } catch {
    res.status(401).json({ message: "Token inválido ou expirado." });
  }
}
