import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isValidIsoDate } from "./date-validation.js";

describe("isValidIsoDate", () => {
  it("aceita datas válidas no formato AAAA-MM-DD", () => {
    assert.equal(isValidIsoDate("2026-12-12"), true);
    assert.equal(isValidIsoDate("2000-01-31"), true);
  });

  it("aceita 29 de fevereiro somente em anos bissextos", () => {
    assert.equal(isValidIsoDate("2024-02-29"), true);
    assert.equal(isValidIsoDate("2000-02-29"), true);
    assert.equal(isValidIsoDate("1900-02-29"), false);
    assert.equal(isValidIsoDate("2026-02-29"), false);
  });

  it("rejeita meses e dias fora do calendário", () => {
    assert.equal(isValidIsoDate("2026-13-01"), false);
    assert.equal(isValidIsoDate("2026-00-10"), false);
    assert.equal(isValidIsoDate("2026-04-31"), false);
    assert.equal(isValidIsoDate("2026-01-00"), false);
    assert.equal(isValidIsoDate("0000-01-01"), false);
  });

  it("rejeita formatos diferentes de AAAA-MM-DD", () => {
    assert.equal(isValidIsoDate("12/12/2026"), false);
    assert.equal(isValidIsoDate("2026-2-03"), false);
    assert.equal(isValidIsoDate("2026-02-03T00:00:00Z"), false);
  });
});
