import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getDb } from "@/lib/db";
import { tokenSessao, verificarSenha } from "@/lib/senha";

export type Usuario = {
  id: string;
  nome: string;
  email: string;
  papel: "admin" | "vendedor";
  whatsapp: string;
  base_id: string | null;
  ativo: boolean;
};

const COOKIE = "vertice_session";
const DIAS = 12;

type LinhaUsuario = {
  id: string;
  nome: string;
  email: string;
  papel: string;
  whatsapp: string;
  base_id: string | null;
  ativo: number;
  senha_hash?: string;
};

function mapear(row: LinhaUsuario): Usuario {
  return {
    id: row.id,
    nome: row.nome,
    email: row.email,
    papel: row.papel === "admin" ? "admin" : "vendedor",
    whatsapp: row.whatsapp ?? "",
    base_id: row.base_id,
    ativo: row.ativo === 1,
  };
}

export async function entrar(email: string, senha: string): Promise<Usuario | null> {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT id, nome, email, papel, whatsapp, base_id, ativo, senha_hash
       FROM usuarios WHERE email = ?`,
    )
    .get(email.trim()) as (LinhaUsuario & { senha_hash: string }) | undefined;
  if (!row || row.ativo !== 1) return null;
  if (!verificarSenha(senha, row.senha_hash)) return null;

  const token = tokenSessao();
  const expira = Date.now() + DIAS * 24 * 60 * 60 * 1000;
  db.prepare("INSERT INTO sessoes (token, usuario_id, expira_em) VALUES (?, ?, ?)").run(token, row.id, expira);
  const jar = await cookies();
  jar.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: DIAS * 24 * 60 * 60,
  });
  return mapear(row);
}

export async function sair() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) getDb().prepare("DELETE FROM sessoes WHERE token = ?").run(token);
  jar.delete(COOKIE);
}

export async function usuarioAtual(): Promise<Usuario | null> {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (!token) return null;
  const db = getDb();
  const row = db
    .prepare(
      `SELECT u.id, u.nome, u.email, u.papel, u.whatsapp, u.base_id, u.ativo, s.expira_em
       FROM sessoes s JOIN usuarios u ON u.id = s.usuario_id
       WHERE s.token = ?`,
    )
    .get(token) as (LinhaUsuario & { expira_em: number }) | undefined;
  if (!row || row.ativo !== 1 || row.expira_em < Date.now()) {
    if (row) db.prepare("DELETE FROM sessoes WHERE token = ?").run(token);
    return null;
  }
  return mapear(row);
}

export async function exigirUsuario(): Promise<Usuario> {
  const usuario = await usuarioAtual();
  if (!usuario) redirect("/login");
  return usuario;
}

export async function exigirAdmin(): Promise<Usuario> {
  const usuario = await exigirUsuario();
  if (usuario.papel !== "admin") redirect("/?aviso=sem-permissao");
  return usuario;
}
