import { Router } from "express";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import { env } from "../config/env.js";
import { TtlCache } from "../lib/ttl-cache.js";
import { fetchUpstreamJson } from "../lib/upstream.js";
import { isValidIsoDate } from "../lib/date-validation.js";

export const footballRouter = Router();

const fixtureQuerySchema = z.object({
  live: z.enum(["all"]).optional(),
  date: z.string().refine(isValidIsoDate, "Informe uma data real no formato AAAA-MM-DD.").optional(),
  timezone: z.literal("America/Sao_Paulo").optional()
}).refine(
  (query) => Boolean(query.live) !== Boolean(query.date),
  "Informe live=all ou uma data válida."
);

const providerLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 60,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Muitas consultas de futebol. Aguarde um minuto." }
});

footballRouter.use(providerLimiter);

// A API-Football tem cota diária limitada. Placares ao vivo mudam rápido;
// resultados e jogos de outras datas quase não mudam.
const LIVE_TTL_MS = 60_000;
const DATE_TTL_MS = 10 * 60_000;
const fixturesCache = new TtlCache<unknown>();

footballRouter.get("/fixtures", async (req, res) => {
  const parsed = fixtureQuerySchema.safeParse(req.query);

  if (!parsed.success) {
    res.status(400).json({
      message: "Parâmetros inválidos. Use live=all ou date=AAAA-MM-DD."
    });
    return;
  }

  if (!env.API_FOOTBALL_KEY) {
    res.status(503).json({
      message: "O serviço de futebol não está configurado no servidor."
    });
    return;
  }

  const params = new URLSearchParams();

  if (parsed.data.live) {
    params.set("live", "all");
  } else if (parsed.data.date) {
    params.set("date", parsed.data.date);
    params.set("timezone", parsed.data.timezone ?? "America/Sao_Paulo");
  }

  try {
    const url = `https://v3.football.api-sports.io/fixtures?${params.toString()}`;
    const ttl = parsed.data.live ? LIVE_TTL_MS : DATE_TTL_MS;

    const payload = await fixturesCache.getOrLoad(url, ttl, () =>
      fetchUpstreamJson(url, { "x-apisports-key": env.API_FOOTBALL_KEY! })
    );

    res.set("Cache-Control", `public, max-age=${Math.floor(ttl / 1000)}`);
    res.status(200).json(payload);
  } catch (error) {
    console.error(
      "Falha ao consultar API-Football:",
      error instanceof Error ? error.message : "Erro desconhecido"
    );
    res.status(502).json({
      message: "Serviço de futebol temporariamente indisponível."
    });
  }
});
