import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { TtlCache } from "./ttl-cache.js";

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

describe("TtlCache", () => {
  it("reaproveita o valor enquanto o TTL não expira", async () => {
    const cache = new TtlCache<number>();
    let calls = 0;
    const loader = async () => ++calls;

    assert.equal(await cache.getOrLoad("a", 1_000, loader), 1);
    assert.equal(await cache.getOrLoad("a", 1_000, loader), 1);
    assert.equal(calls, 1);
  });

  it("recarrega depois que o TTL expira", async () => {
    const cache = new TtlCache<number>();
    let calls = 0;
    const loader = async () => ++calls;

    await cache.getOrLoad("a", 10, loader);
    await sleep(25);

    assert.equal(await cache.getOrLoad("a", 10, loader), 2);
  });

  it("junta requisições simultâneas em uma única chamada", async () => {
    const cache = new TtlCache<string>();
    let calls = 0;
    const loader = async () => {
      calls++;
      await sleep(20);
      return "ok";
    };

    const results = await Promise.all([
      cache.getOrLoad("a", 1_000, loader),
      cache.getOrLoad("a", 1_000, loader),
      cache.getOrLoad("a", 1_000, loader)
    ]);

    assert.deepEqual(results, ["ok", "ok", "ok"]);
    assert.equal(calls, 1);
  });

  it("não guarda falhas: a próxima chamada tenta de novo", async () => {
    const cache = new TtlCache<string>();
    let calls = 0;

    await assert.rejects(
      cache.getOrLoad("a", 1_000, async () => {
        calls++;
        throw new Error("falhou");
      })
    );

    const value = await cache.getOrLoad("a", 1_000, async () => {
      calls++;
      return "recuperou";
    });

    assert.equal(value, "recuperou");
    assert.equal(calls, 2);
  });

  it("respeita o limite de entradas descartando as mais antigas", async () => {
    const cache = new TtlCache<number>(2);
    let calls = 0;
    const loader = async () => ++calls;

    await cache.getOrLoad("a", 10_000, loader);
    await cache.getOrLoad("b", 10_000, loader);
    await cache.getOrLoad("c", 10_000, loader); // expulsa "a"

    assert.equal(calls, 3);
    await cache.getOrLoad("a", 10_000, loader); // precisa recarregar
    assert.equal(calls, 4);
  });
});
