import { Router } from "express";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import { env } from "../config/env.js";

export const footballRouter = Router();

const fixtureQuerySchema = z.object({
  live: z.enum(["all"]).optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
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
    const upstream = await fetch(
      `https://v3.football.api-sports.io/fixtures?${params.toString()}`,
      {
        headers: { "x-apisports-key": env.API_FOOTBALL_KEY },
        signal: AbortSignal.timeout(10_000)
      }
    );

    const payload: unknown = await upstream.json();

    if (!upstream.ok) {
      console.error("API-Football respondeu com status:", upstream.status);
      res.status(502).json({
        message: "Não foi possível consultar os dados de futebol agora."
      });
      return;
    }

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
