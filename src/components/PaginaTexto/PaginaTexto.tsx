import Link from 'next/link';
import type { ReactNode } from 'react';
import styles from './PaginaTexto.module.css';

/** Layout simples para páginas de texto (Termos, Privacidade). */
export function PaginaTexto({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <main className={styles.pagina}>
      <Link href="/" className={styles.voltar}>
        ← Início
      </Link>
      <h1 className={styles.titulo}>{titulo}</h1>
      <p className={styles.revisar} role="note">
        Texto provisório — a revisar antes do lançamento.
      </p>
      <div className={styles.conteudo}>{children}</div>
    </main>
  );
}
