'use client';

import Link from 'next/link';
import { useEffect, useRef, type FormEvent, type ReactNode } from 'react';
import { IconeVoltar } from '@/components/Icones/Icones';
import styles from './Etapa.module.css';

interface PropsEtapa {
  /** Título; use <Destaque> para a palavra em verde, como nas telas ("Insira seu <e-mail.>"). */
  titulo: ReactNode;
  subtitulo?: ReactNode;
  icone?: ReactNode;
  /** Progresso de 0 a 1 (barra abaixo do título). Omita para não mostrar a barra. */
  progresso?: number;
  /** "Voltar": um link (string) ou uma ação (função). */
  voltar?: string | (() => void);
  /** Se informado, o conteúdo vira um <form> com este handler. */
  aoEnviar?: () => void;
  /** Área inferior (botão principal). */
  rodape?: ReactNode;
  children?: ReactNode;
}

export function Destaque({ children }: { children: ReactNode }) {
  return <span className={styles.destaque}>{children}</span>;
}

/**
 * Layout de uma etapa dos fluxos de cadastro, login e recuperação (telas da seção 5 do PDF):
 * Voltar, ícone em círculo verde, título, barra de progresso, campos e botão no rodapé.
 * Ao trocar de etapa, o foco vai para o título (leitores de tela anunciam a nova etapa).
 */
export function Etapa({
  titulo,
  subtitulo,
  icone,
  progresso,
  voltar,
  aoEnviar,
  rodape,
  children,
}: PropsEtapa) {
  const tituloRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    tituloRef.current?.focus();
  }, []);

  const conteudo = (
    <>
      <div className={styles.corpo}>{children}</div>
      {rodape && <div className={styles.rodape}>{rodape}</div>}
    </>
  );

  const aoSubmeter = (e: FormEvent) => {
    e.preventDefault();
    aoEnviar?.();
  };

  return (
    <main className={styles.etapa}>
      {voltar !== undefined && (
        <div className={styles.topo}>
          {typeof voltar === 'string' ? (
            <Link href={voltar} className={styles.voltar}>
              <IconeVoltar tamanho={20} /> Voltar
            </Link>
          ) : (
            <button type="button" onClick={voltar} className={styles.voltar}>
              <IconeVoltar tamanho={20} /> Voltar
            </button>
          )}
        </div>
      )}

      <header className={styles.cabecalho}>
        {icone && <div className={styles.icone}>{icone}</div>}
        <h1 ref={tituloRef} tabIndex={-1} className={styles.titulo}>
          {titulo}
        </h1>
        {subtitulo && <p className={styles.subtitulo}>{subtitulo}</p>}
        {progresso !== undefined && (
          <div
            className={styles.progresso}
            role="progressbar"
            aria-label="Progresso"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progresso * 100)}
          >
            <div
              className={styles.progressoPreenchido}
              style={{ width: `${Math.round(progresso * 100)}%` }}
            />
          </div>
        )}
      </header>

      {aoEnviar ? (
        <form className={styles.formulario} onSubmit={aoSubmeter} noValidate>
          {conteudo}
        </form>
      ) : (
        <div className={styles.formulario}>{conteudo}</div>
      )}
    </main>
  );
}
