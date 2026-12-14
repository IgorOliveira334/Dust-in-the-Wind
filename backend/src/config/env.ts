import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(3333),
  // Número de proxies confiáveis entre a internet e o Express. Use 1 se houver um único proxy reverso.
  TRUST_PROXY_HOPS: z.coerce.number().int().nonnegative().default(0),
  DATABASE_URL: z.string().min(1, "DATABASE_URL não foi configurada."),
  JWT_SECRET: z.string().min(32, "JWT_SECRET precisa ter pelo menos 32 caracteres."),
  CORS_ORIGINS: z.string().default("http://localhost:8100,http://localhost:4200"),
  APP_BASE_URL: z.string().url().default("http://localhost:8100"),
  API_FOOTBALL_KEY: z.string().min(1).optional(),
  NEWSDATA_API_KEY: z.string().min(1).optional(),
  OPENROUTER_API_KEY: z.string().min(1).optional(),
  OPENROUTER_MODEL: z.string().min(1).default("openrouter/free"),
  RESEND_API_KEY: z.string().min(1).optional(),
  RESEND_FROM: z.string().min(1).optional()
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("Configuração inválida:", parsed.error.flatten().fieldErrors);
  throw new Error("Verifique as variáveis de ambiente do backend.");
}

export const env = parsed.data;
export const corsOrigins = env.CORS_ORIGINS.split(",").map((origin) => origin.trim()).filter(Boolean);
