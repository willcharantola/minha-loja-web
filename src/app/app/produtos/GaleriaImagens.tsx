'use client';

import { useId, useRef } from 'react';
import {
  IconeCamera,
  IconeEstrela,
  IconeLixeira,
  IconeSetaDireita,
  IconeSetaEsquerda,
} from '@/components/Icones/Icones';
import { TIPOS_IMAGEM } from '@/lib/upload';
import styles from './GaleriaImagens.module.css';

export interface ItemGaleria {
  id: string | number;
  url: string;
  principal: boolean;
}

interface Props {
  itens: ItemGaleria[];
  maximo: number;
  ocupado: boolean;
  erro: string | null;
  aoAdicionar: (arquivos: File[]) => void;
  aoRemover: (id: ItemGaleria['id']) => void;
  aoTornarPrincipal: (id: ItemGaleria['id']) => void;
  aoMover: (id: ItemGaleria['id'], direcao: -1 | 1) => void;
}

/**
 * Fotos do produto: adicionar (até o máximo), escolher a principal, reordenar e remover.
 * Reordenar usa botões de seta (funciona com teclado e leitor de tela).
 */
export function GaleriaImagens({
  itens,
  maximo,
  ocupado,
  erro,
  aoAdicionar,
  aoRemover,
  aoTornarPrincipal,
  aoMover,
}: Props) {
  const id = useId();
  const entrada = useRef<HTMLInputElement>(null);
  const restantes = maximo - itens.length;

  return (
    <fieldset className={styles.galeria} aria-describedby={`${id}-ajuda`} disabled={ocupado}>
      <legend className={styles.legenda}>Fotos</legend>
      <p id={`${id}-ajuda`} className={styles.ajuda}>
        Até {maximo} fotos (JPG, PNG ou WEBP, até 5 MB). A foto principal aparece primeiro na loja.
      </p>

      <ul className={styles.grade}>
        {itens.map((item, i) => (
          <li key={item.id} className={styles.item}>
            {/* eslint-disable-next-line @next/next/no-img-element -- imagens do usuário ou prévia local */}
            <img
              src={item.url}
              alt={`Foto ${i + 1}${item.principal ? ' (principal)' : ''}`}
              className={styles.foto}
            />
            {item.principal && <span className={styles.selo}>Principal</span>}
            <div className={styles.acoes}>
              <button
                type="button"
                className={styles.acao}
                onClick={() => aoMover(item.id, -1)}
                disabled={i === 0}
                aria-label={`Mover foto ${i + 1} para a esquerda`}
              >
                <IconeSetaEsquerda tamanho={16} />
              </button>
              <button
                type="button"
                className={styles.acao}
                onClick={() => aoTornarPrincipal(item.id)}
                disabled={item.principal}
                aria-label={
                  item.principal ? `Foto ${i + 1} é a principal` : `Tornar a foto ${i + 1} principal`
                }
              >
                <IconeEstrela tamanho={16} preenchida={item.principal} />
              </button>
              <button
                type="button"
                className={styles.acao}
                onClick={() => aoMover(item.id, 1)}
                disabled={i === itens.length - 1}
                aria-label={`Mover foto ${i + 1} para a direita`}
              >
                <IconeSetaDireita tamanho={16} />
              </button>
              <button
                type="button"
                className={`${styles.acao} ${styles.remover}`}
                onClick={() => aoRemover(item.id)}
                aria-label={`Remover foto ${i + 1}`}
              >
                <IconeLixeira tamanho={16} />
              </button>
            </div>
          </li>
        ))}

        {restantes > 0 && (
          <li>
            <button type="button" className={styles.adicionar} onClick={() => entrada.current?.click()}>
              <IconeCamera tamanho={28} />
              {ocupado ? 'Enviando…' : 'Adicionar foto'}
            </button>
          </li>
        )}
      </ul>

      <input
        ref={entrada}
        type="file"
        accept={TIPOS_IMAGEM.join(',')}
        multiple
        hidden
        aria-label="Escolher fotos"
        onChange={(e) => {
          const arquivos = Array.from(e.target.files ?? []);
          e.target.value = ''; // permite escolher o mesmo arquivo de novo
          if (arquivos.length) aoAdicionar(arquivos.slice(0, restantes));
        }}
      />

      {erro && (
        <p className={styles.erro} role="alert">
          {erro}
        </p>
      )}
    </fieldset>
  );
}
