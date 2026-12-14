import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  updateProfileSchema
} from "./auth.schemas.js";

const validPassword = "Senha-forte-123";

describe("auth schemas", () => {
  it("normaliza nome e e-mail no cadastro", () => {
    const result = registerSchema.safeParse({
      name: "  Igor  ",
      email: " IGOR@EXAMPLE.COM ",
      password: validPassword
    });

    assert.equal(result.success, true);
    if (result.success) {
      assert.equal(result.data.name, "Igor");
      assert.equal(result.data.email, "igor@example.com");
    }
  });

  it("rejeita cadastro com nome curto, e-mail inválido ou senha curta", () => {
    assert.equal(registerSchema.safeParse({
      name: "I", email: "igor@example.com", password: validPassword
    }).success, false);
    assert.equal(registerSchema.safeParse({
      name: "Igor", email: "não-é-email", password: validPassword
    }).success, false);
    assert.equal(registerSchema.safeParse({
      name: "Igor", email: "igor@example.com", password: "curta"
    }).success, false);
  });

  it("limita senha pelo tamanho em bytes UTF-8", () => {
    const multibytePassword = "á".repeat(37);
    assert.equal(registerSchema.safeParse({
      name: "Igor", email: "igor@example.com", password: multibytePassword
    }).success, false);
  });

  it("normaliza e-mail no login e rejeita senha vazia", () => {
    const result = loginSchema.safeParse({
      email: " IGOR@EXAMPLE.COM ", password: validPassword
    });

    assert.equal(result.success, true);
    if (result.success) assert.equal(result.data.email, "igor@example.com");

    assert.equal(loginSchema.safeParse({
      email: "igor@example.com", password: ""
    }).success, false);
  });

  it("exige pelo menos um campo no perfil", () => {
    assert.equal(updateProfileSchema.safeParse({}).success, false);
    assert.equal(updateProfileSchema.safeParse({ name: "Novo Nome" }).success, true);
  });

  it("exige senha atual e nova senha juntas", () => {
    assert.equal(updateProfileSchema.safeParse({
      newPassword: validPassword
    }).success, false);

    assert.equal(updateProfileSchema.safeParse({
      currentPassword: "senha-atual",
      newPassword: validPassword
    }).success, true);
  });

  it("valida e normaliza e-mail para recuperação", () => {
    const result = forgotPasswordSchema.safeParse({ email: " USER@EXAMPLE.COM " });
    assert.equal(result.success, true);
    if (result.success) assert.equal(result.data.email, "user@example.com");
  });

  it("aceita somente token hexadecimal de 64 caracteres e senha válida", () => {
    assert.equal(resetPasswordSchema.safeParse({
      token: "a".repeat(64), password: validPassword
    }).success, true);
    assert.equal(resetPasswordSchema.safeParse({
      token: "x".repeat(64), password: validPassword
    }).success, false);
    assert.equal(resetPasswordSchema.safeParse({
      token: "a".repeat(63), password: validPassword
    }).success, false);
  });
});
