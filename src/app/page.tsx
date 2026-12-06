import Link from 'next/link';
import { APP_NAME } from '@/config/app';
import styles from './page.module.css';

/**
 * Página inicial PROVISÓRIA (tela de abertura do PDF). O site de divulgação completo
 * (o que é, como funciona, preço) chega na Fase 7.
 */
export default function Inicio() {
  return (
    <main className={styles.pagina}>
      <p className={styles.marca}>{APP_NAME}</p>
      <h1 className={styles.titulo}>Impulsione seus produtos!</h1>
      <div className={styles.acoes}>
        <Link href="/cadastro" className={styles.botao}>
          Me cadastrar
        </Link>
        <p className={styles.entrar}>
          Já possui uma conta? <Link href="/entrar">Entrar.</Link>
        </p>
      </div>
    </main>
  );
}
