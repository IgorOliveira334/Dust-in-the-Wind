import { Router } from "express";
import rateLimit from "express-rate-limit";
import { env } from "../config/env.js";
import { TtlCache } from "../lib/ttl-cache.js";
import { fetchUpstreamJson } from "../lib/upstream.js";

export const newsRouter = Router();

// A cota do NewsData é diária; notícias novas a cada 10 minutos bastam.
const NEWS_TTL_MS = 10 * 60_000;
const newsCache = new TtlCache<unknown>(5);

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
    const url = "https://newsdata.io/api/1/latest?q=futebol&language=pt";

    const payload = await newsCache.getOrLoad(url, NEWS_TTL_MS, () =>
      fetchUpstreamJson(url, { "X-ACCESS-KEY": env.NEWSDATA_API_KEY! })
    );

    res.set("Cache-Control", `public, max-age=${Math.floor(NEWS_TTL_MS / 1000)}`);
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
