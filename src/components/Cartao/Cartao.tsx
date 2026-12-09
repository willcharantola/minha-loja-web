import type { ReactNode } from 'react';
import styles from './Cartao.module.css';

interface PropsCartao {
  titulo: string;
  subtitulo?: string;
  icone?: ReactNode;
  /** Ação no canto (ex.: botão de editar). */
  acao?: ReactNode;
  children: ReactNode;
}

/** Cartão de seção (Pagamentos, Entregas...), com sombra suave como nas telas. */
export function Cartao({ titulo, subtitulo, icone, acao, children }: PropsCartao) {
  return (
    <section className={styles.cartao} aria-label={titulo}>
      <header className={styles.cabecalho}>
        {icone && <span className={styles.icone}>{icone}</span>}
        <div className={styles.titulos}>
          <h2 className={styles.titulo}>{titulo}</h2>
          {subtitulo && <p className={styles.subtitulo}>{subtitulo}</p>}
        </div>
        {acao}
      </header>
      {children}
    </section>
  );
}

/** Mensagem de resultado de uma ação ("Alterações salvas.") ou de erro. */
export function Aviso({ tipo, children }: { tipo: 'sucesso' | 'erro'; children: ReactNode }) {
  return (
    <p className={tipo === 'erro' ? styles.erro : styles.sucesso} role={tipo === 'erro' ? 'alert' : 'status'}>
      {children}
    </p>
  );
}
