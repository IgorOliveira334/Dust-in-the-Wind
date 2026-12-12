import assert from "node:assert/strict";
import test from "node:test";
import { passwordFingerprint } from "./password-fingerprint.js";

test("gera a mesma impressão digital para o mesmo hash", () => {
  assert.equal(
    passwordFingerprint("$2b$12$hash-de-exemplo"),
    passwordFingerprint("$2b$12$hash-de-exemplo")
  );
});

test("gera impressões digitais diferentes quando o hash da senha muda", () => {
  assert.notEqual(
    passwordFingerprint("$2b$12$hash-antigo"),
    passwordFingerprint("$2b$12$hash-novo")
  );
});

test("retorna uma impressão digital hexadecimal curta", () => {
  const fingerprint = passwordFingerprint("hash-de-senha");

  assert.match(fingerprint, /^[a-f0-9]{16}$/);
});
