'use client';

import Link from 'next/link';
import { useState } from 'react';
import { IconeOculto } from '@/components/Icones/Icones';
import { corDoTextoSobre } from '@/lib/cor';
import { formatarPreco } from '@/lib/dinheiro';
import type { Categoria, ProdutoResumo } from '@/types/api';
import styles from './ListaProdutos.module.css';

const TODOS = 'todos';
const SEM_CATEGORIA = 'sem';
type Filtro = typeof TODOS | typeof SEM_CATEGORIA | number;

interface Props {
  produtos: ProdutoResumo[];
  categorias: Categoria[];
  /** Cor da loja: pinta a aba ativa (como nas telas). */
  corBase: string | null;
}

/** Abas de categoria + lista de produtos. Cada produto abre a edição. */
export function ListaProdutos({ produtos, categorias, corBase }: Props) {
  const [filtro, setFiltro] = useState<Filtro>(TODOS);

  const comProdutos = categorias.filter((c) => produtos.some((p) => p.id_categoria === c.id_categoria));
  const temSemCategoria = produtos.some((p) => p.id_categoria === null);
  const abas: { valor: Filtro; rotulo: string }[] = [
    { valor: TODOS, rotulo: 'Todos' },
    ...comProdutos.map((c) => ({ valor: c.id_categoria, rotulo: c.nome })),
    ...(temSemCategoria && comProdutos.length > 0
      ? [{ valor: SEM_CATEGORIA as Filtro, rotulo: 'Sem categoria' }]
      : []),
  ];

  const visiveis = produtos.filter((p) =>
    filtro === TODOS ? true : filtro === SEM_CATEGORIA ? p.id_categoria === null : p.id_categoria === filtro,
  );

  const estiloAtivo = corBase ? { backgroundColor: corBase, color: corDoTextoSobre(corBase) } : undefined;

  return (
    <>
      {abas.length > 1 && (
        <div className={styles.abas} role="group" aria-label="Filtrar por categoria">
          {abas.map((aba) => {
            const ativa = aba.valor === filtro;
            return (
              <button
                key={aba.valor}
                type="button"
                className={`${styles.aba} ${ativa ? styles.abaAtiva : ''}`}
                style={ativa ? estiloAtivo : undefined}
                aria-pressed={ativa}
                onClick={() => setFiltro(aba.valor)}
              >
                {aba.rotulo}
              </button>
            );
          })}
        </div>
      )}

      <ul className={styles.lista}>
        {visiveis.map((p) => (
          <li key={p.id_produto}>
            <Link href={`/app/produtos/${p.id_produto}`} className={styles.produto}>
              {p.imagem_principal ? (
                // eslint-disable-next-line @next/next/no-img-element -- imagens do usuário
                <img src={p.imagem_principal} alt="" className={styles.foto} loading="lazy" />
              ) : (
                <span className={styles.semFoto} aria-hidden="true" />
              )}
              <span className={styles.nome}>
                {p.nome}
                {!p.visivel && (
                  <span className={styles.oculto}>
                    <IconeOculto tamanho={14} /> Oculto
                  </span>
                )}
              </span>
              <span className={styles.preco}>{formatarPreco(p.preco)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
