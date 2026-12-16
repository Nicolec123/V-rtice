import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

export function hashSenha(senha: string): string {
  const sal = randomBytes(16).toString("hex");
  const hash = scryptSync(senha, sal, 32).toString("hex");
  return `${sal}:${hash}`;
}

export function verificarSenha(senha: string, armazenada: string): boolean {
  const [sal, hash] = armazenada.split(":");
  if (!sal || !hash) return false;
  const calculado = scryptSync(senha, sal, 32);
  const original = Buffer.from(hash, "hex");
  if (original.length !== calculado.length) return false;
  return timingSafeEqual(original, calculado);
}

export function tokenSessao(): string {
  return randomBytes(24).toString("base64url");
}
