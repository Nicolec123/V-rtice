"use client";

import { useRef, useState } from "react";
import { Check, Copy, Eye, EyeOff } from "lucide-react";

// Campo de senha com olho pra mostrar e, se pedir, botão de copiar.
// naoEnviar tira o name: o formulário não manda a senha (uso na edição do próprio usuário).
export function CampoSenha({
  name,
  rotulo,
  autoComplete,
  minLength,
  required = true,
  copiar = false,
  naoEnviar = false,
}: {
  name?: string;
  rotulo: string;
  autoComplete: string;
  minLength?: number;
  required?: boolean;
  copiar?: boolean;
  naoEnviar?: boolean;
}) {
  const campo = useRef<HTMLInputElement>(null);
  const [visivel, setVisivel] = useState(false);
  const [copiado, setCopiado] = useState(false);

  async function copiarSenha() {
    const valor = campo.current?.value ?? "";
    if (!valor) return;
    await navigator.clipboard.writeText(valor);
    setCopiado(true);
    window.setTimeout(() => setCopiado(false), 1600);
  }

  return (
    <label className="campo">
      <span>{rotulo}</span>
      <span className={copiar ? "senha-linha tem-copiar" : "senha-linha"}>
        <input
          ref={campo}
          name={naoEnviar ? undefined : name}
          type={visivel ? "text" : "password"}
          autoComplete={autoComplete}
          required={required && !naoEnviar}
          minLength={minLength}
        />
        {copiar ? (
          <button className="olho-senha copiar" type="button" onClick={() => void copiarSenha()} aria-label={copiado ? "Senha copiada" : "Copiar senha"}>
            {copiado ? <Check size={18} aria-hidden /> : <Copy size={18} aria-hidden />}
          </button>
        ) : null}
        <button
          className="olho-senha"
          type="button"
          onClick={() => setVisivel((atual) => !atual)}
          aria-label={visivel ? "Ocultar senha" : "Mostrar senha"}
        >
          {visivel ? <EyeOff size={18} aria-hidden /> : <Eye size={18} aria-hidden />}
        </button>
      </span>
    </label>
  );
}
