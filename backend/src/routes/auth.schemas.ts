import { z } from "zod";

const passwordSchema = z.string().min(12).refine(
  (value) => Buffer.byteLength(value, "utf8") <= 72,
  "A senha deve ter no máximo 72 bytes em UTF-8."
);

const loginPasswordSchema = z.string().min(1).refine(
  (value) => Buffer.byteLength(value, "utf8") <= 72,
  "A senha informada é inválida."
);

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(255).transform((value) => value.toLowerCase()),
  password: passwordSchema
});

export const loginSchema = z.object({
  email: z.string().trim().email().max(255).transform((value) => value.toLowerCase()),
  password: loginPasswordSchema
});

export const updateProfileSchema = z.object({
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

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email().max(255).transform((value) => value.toLowerCase())
});

export const resetPasswordSchema = z.object({
  token: z.string().regex(/^[a-f0-9]{64}$/i),
  password: passwordSchema
});
