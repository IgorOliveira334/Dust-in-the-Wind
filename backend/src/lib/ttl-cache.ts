/**
 * Cache em memória com TTL e deduplicação de requisições simultâneas.
 *
 * Protege a cota das APIs externas (API-Football, NewsData): várias
 * requisições iguais dentro da janela de TTL geram uma única chamada ao
 * provedor, independentemente de quantos clientes estejam consultando.
 */
type Entry<T> = { value: T; expiresAt: number };

export class TtlCache<T> {
  private readonly entries = new Map<string, Entry<T>>();
  private readonly inFlight = new Map<string, Promise<T>>();

  constructor(private readonly maxEntries = 100) {}

  async getOrLoad(key: string, ttlMs: number, loader: () => Promise<T>): Promise<T> {
    const cached = this.entries.get(key);

    if (cached && cached.expiresAt > Date.now()) {
      return cached.value;
    }

    const pending = this.inFlight.get(key);

    if (pending) {
      return pending;
    }

    const request = loader()
      .then((value) => {
        this.set(key, value, ttlMs);
        return value;
      })
      .finally(() => {
        this.inFlight.delete(key);
      });

    this.inFlight.set(key, request);
    return request;
  }

  private set(key: string, value: T, ttlMs: number): void {
    if (this.entries.size >= this.maxEntries) {
      const now = Date.now();

      for (const [entryKey, entry] of this.entries) {
        if (entry.expiresAt <= now) this.entries.delete(entryKey);
      }

      if (this.entries.size >= this.maxEntries) {
        const oldest = this.entries.keys().next().value;
        if (oldest !== undefined) this.entries.delete(oldest);
      }
    }

    this.entries.set(key, { value, expiresAt: Date.now() + ttlMs });
  }
}
