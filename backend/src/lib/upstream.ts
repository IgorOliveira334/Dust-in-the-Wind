/** Erro de provedor externo, com o status HTTP já traduzido para o cliente. */
export class UpstreamError extends Error {
  constructor(message: string, readonly upstreamStatus?: number) {
    super(message);
    this.name = "UpstreamError";
  }
}

/** Faz GET em um provedor externo e devolve o JSON; lança UpstreamError se falhar. */
export async function fetchUpstreamJson(
  url: string,
  headers: Record<string, string>,
  timeoutMs = 10_000
): Promise<unknown> {
  const response = await fetch(url, { headers, signal: AbortSignal.timeout(timeoutMs) });
  const payload: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    throw new UpstreamError(`Provedor respondeu com status ${response.status}.`, response.status);
  }

  if (payload === null) {
    throw new UpstreamError("Provedor retornou uma resposta que não é JSON.");
  }

  return payload;
}
