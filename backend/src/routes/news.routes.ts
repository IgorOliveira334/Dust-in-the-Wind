import { Router } from "express";
import rateLimit from "express-rate-limit";
import { env } from "../config/env.js";

export const newsRouter = Router();

newsRouter.use(rateLimit({
  windowMs: 60 * 1000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Muitas consultas de notícias. Aguarde um minuto." }
}));

newsRouter.get("/latest", async (_req, res) => {
  if (!env.NEWSDATA_API_KEY) {
    res.status(503).json({
      status: "error",
      message: "O serviço de notícias não está configurado no servidor."
    });
    return;
  }

  try {
    const params = new URLSearchParams({
      apikey: env.NEWSDATA_API_KEY,
      q: "futebol",
      language: "pt"
    });

    const upstream = await fetch(
      `https://newsdata.io/api/1/latest?${params.toString()}`,
      { signal: AbortSignal.timeout(10_000) }
    );

    const payload: unknown = await upstream.json();

    if (!upstream.ok) {
      console.error("NewsData respondeu com status:", upstream.status);
      res.status(502).json({
        status: "error",
        message: "Não foi possível consultar as notícias agora."
      });
      return;
    }

    res.status(200).json(payload);
  } catch (error) {
    console.error(
      "Falha ao consultar NewsData:",
      error instanceof Error ? error.message : "Erro desconhecido"
    );
    res.status(502).json({
      status: "error",
      message: "Serviço de notícias temporariamente indisponível."
    });
  }
});
