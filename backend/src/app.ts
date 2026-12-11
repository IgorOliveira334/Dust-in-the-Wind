import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { corsOrigins } from "./config/env.js";
import { prisma } from "./lib/prisma.js";
import { authRouter } from "./routes/auth.routes.js";
import { footballRouter } from "./routes/football.routes.js";
import { newsRouter } from "./routes/news.routes.js";

export const app = express();

app.disable("x-powered-by");
app.set("trust proxy", 1);

app.use(helmet());

app.use(cors({
  origin(origin, callback) {
    // Permite chamadas sem Origin para health checks e ferramentas de servidor.
    if (!origin || corsOrigins.includes(origin)) {
      callback(null, true);
      return;
    }

    callback(new Error("Origem não permitida pelo CORS."));
  },
  methods: ["GET", "POST", "PATCH", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json({ limit: "10kb" }));

app.get("/health", async (_req, res) => {
  await prisma.$queryRaw`SELECT 1`;
  res.json({ status: "ok", service: "dust-in-the-wind-api" });
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    message: "Muitas tentativas. Aguarde alguns minutos e tente novamente."
  }
});

app.use("/api/auth", authLimiter, authRouter);
app.use("/api/football", footballRouter);
app.use("/api/news", newsRouter);

app.use((_req, res) => {
  res.status(404).json({ message: "Rota não encontrada." });
});

app.use((
  error: unknown,
  _req: express.Request,
  res: express.Response,
  _next: express.NextFunction
) => {
  console.error(
    "Erro interno:",
    error instanceof Error ? error.message : "Erro desconhecido"
  );

  res.status(500).json({ message: "Erro interno do servidor." });
});
