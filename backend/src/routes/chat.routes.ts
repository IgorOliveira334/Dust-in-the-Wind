import { Router } from "express";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import { env } from "../config/env.js";

export const chatRouter = Router();

const chatRequestSchema = z.object({
  messages: z.array(z.object({
    role: z.enum(["user", "assistant"]),
    content: z.string().trim().min(1).max(3000)
  })).min(1).max(10).refine(
    (messages) => messages[messages.length - 1]?.role === "user",
    "A última mensagem deve ser do usuário."
  )
});

chatRouter.use(rateLimit({
  windowMs: 60 * 1000,
  limit: 12,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Muitas mensagens. Aguarde um minuto e tente novamente." }
}));

chatRouter.post("/", async (req, res) => {
  const parsed = chatRequestSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({ message: "Envie uma mensagem válida." });
    return;
  }

  if (!env.OPENROUTER_API_KEY) {
    res.status(503).json({
      message: "O assistente ainda não foi configurado no servidor."
    });
    return;
  }

  try {
    const upstream = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": env.APP_BASE_URL,
        "X-Title": "Dust in the Wind"
      },
      body: JSON.stringify({
        model: env.OPENROUTER_MODEL,
        messages: [
          {
            role: "system",
            content: "Você é um assistente especializado em futebol. Responda de forma clara e educada. Priorize perguntas sobre futebol; se o assunto não for relacionado, explique brevemente seu foco."
          },
          ...parsed.data.messages
        ]
      }),
      signal: AbortSignal.timeout(25_000)
    });

    const payload: unknown = await upstream.json().catch(() => null);

    if (!upstream.ok) {
      console.error("OpenRouter respondeu com status:", upstream.status);
      res.status(upstream.status === 429 ? 503 : 502).json({
        message: "O assistente está temporariamente indisponível."
      });
      return;
    }

    const content = (payload as {
      choices?: Array<{ message?: { content?: unknown } }>;
    } | null)?.choices?.[0]?.message?.content;

    const answer = typeof content === "string"
      ? content.trim()
      : Array.isArray(content)
        ? content
            .filter((part): part is { type: string; text: string } =>
              typeof part === "object" &&
              part !== null &&
              "type" in part &&
              part.type === "text" &&
              "text" in part &&
              typeof part.text === "string"
            )
            .map((part) => part.text)
            .join("\n")
            .trim()
        : "";

    if (!answer) {
      console.error("OpenRouter retornou uma resposta sem conteúdo textual.");
      res.status(502).json({
        message: "O assistente retornou uma resposta inválida."
      });
      return;
    }

    res.json({ message: answer });
  } catch (error) {
    console.error(
      "Falha ao consultar OpenRouter:",
      error instanceof Error ? error.message : "Erro desconhecido"
    );
    res.status(502).json({
      message: "Não foi possível conectar ao assistente agora."
    });
  }
});
