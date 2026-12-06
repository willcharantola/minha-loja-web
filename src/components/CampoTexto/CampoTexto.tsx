'use client';

import { forwardRef, useId, useState, type InputHTMLAttributes } from 'react';
import { IconeOlho, IconeOlhoFechado } from '@/components/Icones/Icones';
import styles from './CampoTexto.module.css';

interface PropsCampoTexto extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> {
  rotulo: string;
  erro?: string | null;
  /** Texto de ajuda exibido abaixo do campo. */
  ajuda?: string;
  /** Em campos de senha, mostra o botão de exibir/ocultar. */
  alternarSenha?: boolean;
}

/** Campo com <label>, mensagem de erro ligada por aria-describedby e (opcional) olho da senha. */
export const CampoTexto = forwardRef<HTMLInputElement, PropsCampoTexto>(function CampoTexto(
  { rotulo, erro, ajuda, alternarSenha = false, type = 'text', className, ...props },
  ref,
) {
  const id = useId();
  const [senhaVisivel, setSenhaVisivel] = useState(false);
  const idErro = `${id}-erro`;
  const idAjuda = `${id}-ajuda`;
  const descritores = [erro ? idErro : '', ajuda ? idAjuda : ''].filter(Boolean).join(' ') || undefined;
  const tipo = alternarSenha && senhaVisivel ? 'text' : type;

  return (
    <div className={`${styles.campo} ${className ?? ''}`}>
      <label htmlFor={id} className={styles.rotulo}>
        {rotulo}
      </label>
      <div className={styles.caixa}>
        <input
          ref={ref}
          id={id}
          type={tipo}
          className={`${styles.entrada} ${erro ? styles.entradaComErro : ''}`}
          aria-invalid={erro ? true : undefined}
          aria-describedby={descritores}
          {...props}
        />
        {alternarSenha && (
          <button
            type="button"
            className={styles.olho}
            onClick={() => setSenhaVisivel((v) => !v)}
            aria-label={senhaVisivel ? 'Ocultar senha' : 'Mostrar senha'}
            aria-pressed={senhaVisivel}
          >
            {senhaVisivel ? <IconeOlhoFechado tamanho={20} /> : <IconeOlho tamanho={20} />}
          </button>
        )}
      </div>
      {ajuda && !erro && (
        <p id={idAjuda} className={styles.ajuda}>
          {ajuda}
        </p>
      )}
      {erro && (
        <p id={idErro} className={styles.erro}>
          {erro}
        </p>
      )}
    </div>
  );
});
