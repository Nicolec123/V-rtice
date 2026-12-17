"use client";

import Link from "next/link";
import { useLinkStatus } from "next/link";
import type { ReactNode } from "react";

/**
 * O selo só existe dentro do Link.
 * O Next avisa na hora do clique, antes da página nova terminar de chegar.
 */
function SeloAbrindo() {
  const { pending } = useLinkStatus();
  if (!pending) return null;
  return <span className="abrindo">Abrindo…</span>;
}

/** Link do menu: prefetch ligado e feedback imediato no item clicado. */
export function LinkMenu({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Link href={href} className={className} prefetch>
      <span>{children}</span>
      <SeloAbrindo />
    </Link>
  );
}
