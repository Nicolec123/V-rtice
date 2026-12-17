"use server";

// Funções chamadas direto pelo formulário. "use server" faz elas rodarem no servidor.
import { redirect } from "next/navigation";
import { entrar, sair } from "@/lib/auth";

// O form de login manda pra cá. Se errar, volta pra mesma tela com a mensagem.
export async function acaoEntrar(formData: FormData) {
  const email = String(formData.get("email") ?? "");
  const senha = String(formData.get("senha") ?? "");
  const usuario = await entrar(email, senha);
  if (!usuario) redirect("/login?erro=E-mail%20ou%20senha%20n%C3%A3o%20conferem.");
  redirect("/");
}

// Sai da conta e volta pra tela de login.
export async function acaoSair() {
  await sair();
  redirect("/login");
}
