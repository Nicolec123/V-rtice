import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

// Não guardo a senha em texto. Guardo sal + hash, no formato "sal:hash".
export function hashSenha(senha: string): string {
  const sal = randomBytes(16).toString("hex");
  const hash = scryptSync(senha, sal, 32).toString("hex");
  return `${sal}:${hash}`;
}

// Calcula o hash de novo e compara. timingSafeEqual evita vazar a senha pelo tempo da comparação.
export function verificarSenha(senha: string, armazenada: string): boolean {
  const [sal, hash] = armazenada.split(":");
  if (!sal || !hash) return false;
  const calculado = scryptSync(senha, sal, 32);
  const original = Buffer.from(hash, "hex");
  if (original.length !== calculado.length) return false;
  return timingSafeEqual(original, calculado);
}

// Token aleatório da sessão e também do link público da proposta.
export function tokenSessao(): string {
  return randomBytes(24).toString("base64url");
}
