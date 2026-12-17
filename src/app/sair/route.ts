import { redirect } from "next/navigation";
import { sair } from "@/lib/auth";

/**
 * POST /sair
 * O menu envia para cá. GET de propósito não existe: um link com prefetch sairia da conta sozinho.
 */
export async function POST() {
  await sair();
  redirect("/login");
}
