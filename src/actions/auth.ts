"use server";

import { redirect } from "next/navigation";
import { entrar, sair } from "@/lib/auth";

export async function acaoEntrar(formData: FormData) {
  const email = String(formData.get("email") ?? "");
  const senha = String(formData.get("senha") ?? "");
  const usuario = await entrar(email, senha);
  if (!usuario) redirect("/login?erro=E-mail%20ou%20senha%20n%C3%A3o%20conferem.");
  redirect("/");
}

export async function acaoSair() {
  await sair();
  redirect("/login");
}
