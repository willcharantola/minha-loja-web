'use client';

import { useId, useRef, type ClipboardEvent, type KeyboardEvent } from 'react';
import styles from './CampoCodigo.module.css';

interface PropsCampoCodigo {
  valor: string;
  aoMudar: (valor: string) => void;
  rotulo: string;
  erro?: string | null;
  digitos?: number;
  desabilitado?: boolean;
}

/**
 * Código numérico em caixas separadas (uma por dígito). Avança sozinho ao digitar,
 * volta com Backspace e aceita colar o código inteiro.
 */
export function CampoCodigo({ valor, aoMudar, rotulo, erro, digitos = 6, desabilitado }: PropsCampoCodigo) {
  const id = useId();
  const caixas = useRef<(HTMLInputElement | null)[]>([]);
  const valores = Array.from({ length: digitos }, (_, i) => valor[i] ?? '');

  const focar = (indice: number) => caixas.current[Math.max(0, Math.min(digitos - 1, indice))]?.focus();

  const definirDigito = (indice: number, digito: string) => {
    const novo = [...valores];
    novo[indice] = digito;
    aoMudar(novo.join('').slice(0, digitos));
  };

  const aoDigitar = (indice: number, texto: string) => {
    const numeros = texto.replace(/\D/g, '');
    if (!numeros) return definirDigito(indice, '');
    if (numeros.length > 1) return preencherAPartirDe(indice, numeros);
    definirDigito(indice, numeros);
    focar(indice + 1);
  };

  const preencherAPartirDe = (indice: number, numeros: string) => {
    const novo = [...valores];
    for (let i = 0; i < numeros.length && indice + i < digitos; i++) novo[indice + i] = numeros[i];
    aoMudar(novo.join(''));
    focar(indice + numeros.length);
  };

  const aoTeclar = (indice: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !valores[indice] && indice > 0) {
      e.preventDefault();
      definirDigito(indice - 1, '');
      focar(indice - 1);
    } else if (e.key === 'ArrowLeft') {
      focar(indice - 1);
    } else if (e.key === 'ArrowRight') {
      focar(indice + 1);
    }
  };

  const aoColar = (indice: number, e: ClipboardEvent<HTMLInputElement>) => {
    const numeros = e.clipboardData.getData('text').replace(/\D/g, '');
    if (!numeros) return;
    e.preventDefault();
    preencherAPartirDe(indice, numeros);
  };

  return (
    <fieldset className={styles.grupo} aria-describedby={erro ? `${id}-erro` : undefined}>
      <legend className={styles.legenda}>{rotulo}</legend>
      <div className={styles.caixas}>
        {valores.map((digito, i) => (
          <input
            key={i}
            ref={(el) => {
              caixas.current[i] = el;
            }}
            className={`${styles.caixa} ${erro ? styles.caixaComErro : ''}`}
            type="text"
            inputMode="numeric"
            autoComplete={i === 0 ? 'one-time-code' : 'off'}
            pattern="[0-9]*"
            maxLength={digitos}
            value={digito}
            disabled={desabilitado}
            aria-label={`Dígito ${i + 1} de ${digitos}`}
            aria-invalid={erro ? true : undefined}
            onChange={(e) => aoDigitar(i, e.target.value)}
            onKeyDown={(e) => aoTeclar(i, e)}
            onPaste={(e) => aoColar(i, e)}
            onFocus={(e) => e.target.select()}
          />
        ))}
      </div>
      {erro && (
        <p id={`${id}-erro`} className={styles.erro} role="alert">
          {erro}
        </p>
      )}
    </fieldset>
  );
}
