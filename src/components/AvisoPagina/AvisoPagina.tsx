import Link from 'next/link';
import type { ReactNode } from 'react';
import { APP_NAME } from '@/config/app';
import styles from './AvisoPagina.module.css';

interface Props {
  icone: ReactNode;
  titulo: string;
  children?: ReactNode;
}

/** Página inteira com uma mensagem centralizada (404, loja indisponível, erro). */
export function AvisoPagina({ icone, titulo, children }: Props) {
  return (
    <main className={styles.pagina}>
      <div className={styles.cartao}>
        <span className={styles.icone}>{icone}</span>
        <h1 className={styles.titulo}>{titulo}</h1>
        {children}
      </div>
      <p className={styles.rodape}>
        <Link href="/">{APP_NAME}</Link>
      </p>
    </main>
  );
}
