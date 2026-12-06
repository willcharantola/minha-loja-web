import type { ButtonHTMLAttributes } from 'react';
import styles from './Botao.module.css';

type Variante = 'primario' | 'acao' | 'contorno' | 'texto';

interface PropsBotao extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** primario: azul-marinho ("Próximo", "Concluir"); acao: verde; contorno; texto (link). */
  variante?: Variante;
  carregando?: boolean;
  larguraTotal?: boolean;
}

export function Botao({
  variante = 'primario',
  carregando = false,
  larguraTotal = false,
  disabled,
  className,
  children,
  type = 'button',
  ...props
}: PropsBotao) {
  const classes = [styles.botao, styles[variante], larguraTotal ? styles.larguraTotal : '', className ?? '']
    .filter(Boolean)
    .join(' ');
  return (
    <button
      type={type}
      className={classes}
      disabled={disabled || carregando}
      aria-busy={carregando || undefined}
      {...props}
    >
      {carregando ? <span className={styles.carregando}>Aguarde…</span> : children}
    </button>
  );
}
