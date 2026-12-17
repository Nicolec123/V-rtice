// Mostra (11) 98888-0000. Se o número estiver estranho, devolvo do jeito que veio.
export function formatarCelular(telefone: string): string {
  const digitos = telefone.replace(/\D/g, "");
  if (digitos.length === 11) return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 7)}-${digitos.slice(7)}`;
  if (digitos.length === 10) return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 6)}-${digitos.slice(6)}`;
  return telefone;
}

// Link wa.me. Se a pessoa não digitou o 55, eu coloco. O texto da mensagem vai codificado.
export function linkWhatsapp(telefone: string, texto: string): string {
  const digitos = telefone.replace(/\D/g, "");
  const comPais = digitos.startsWith("55") ? digitos : `55${digitos}`;
  return `https://wa.me/${comPais}?text=${encodeURIComponent(texto)}`;
}
