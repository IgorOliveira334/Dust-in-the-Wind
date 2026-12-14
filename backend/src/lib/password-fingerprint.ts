import { createHash } from "node:crypto";

/**
 * Fingerprint curta do hash atual da senha para invalidar JWTs após a troca.
 */
export function passwordFingerprint(passwordHash: string): string {
  return createHash("sha256").update(passwordHash).digest("hex").slice(0, 16);
}
