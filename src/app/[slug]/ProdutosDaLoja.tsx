'use client';

/* eslint-disable @next/next/no-img-element -- imagens do lojista vêm de domínio variável (ver CLAUDE.md) */
import { useState } from 'react';
import { IconeSacola, IconeWhatsapp } from '@/components/Icones/Icones';
import { linkDePedido } from '@/lib/contato';
import { formatarPreco } from '@/lib/dinheiro';
import type { LojaPublica, ProdutoPublico } from '@/types/api';
import styles from './ProdutosDaLoja.module.css';

const TODOS = 'todos';
const SEM_CATEGORIA = 'sem';
type Filtro = typeof TODOS | typeof SEM_CATEGORIA | number;

/** Quantas fotos do topo carregam na hora (o resto, ao rolar). */
const FOTOS_PRIORITARIAS = 4;

interface Aba {
  valor: Filtro;
  rotulo: string;
}

/**
 * "Todos" + as categorias na ordem do lojista + "Outros" (sem categoria), como as abas do /app.
 * A API já manda só categorias com produtos visíveis.
 */
export function abasDaLoja(loja: Pick<LojaPublica, 'categorias' | 'produtos'>): Aba[] {
  const temSemCategoria = loja.produtos.some(
    (p) => p.id_categoria === null || !loja.categorias.some((c) => c.id_categoria === p.id_categoria),
  );
  return [
    { valor: TODOS, rotulo: 'Todos' },
    ...loja.categorias.map((c) => ({ valor: c.id_categoria, rotulo: c.nome })),
    ...(temSemCategoria && loja.categorias.length > 0
      ? [{ valor: SEM_CATEGORIA as Filtro, rotulo: 'Outros' }]
      : []),
  ];
}

function passaNoFiltro(produto: ProdutoPublico, filtro: Filtro, idsCategorias: number[]): boolean {
  if (filtro === TODOS) return true;
  if (filtro === SEM_CATEGORIA)
    return produto.id_categoria === null || !idsCategorias.includes(produto.id_categoria);
  return produto.id_categoria === filtro;
}

interface Props {
  loja: Pick<LojaPublica, 'categorias' | 'produtos' | 'link_whatsapp'>;
}

/** Abas de categoria + lista de produtos (foto, nome e descrição, preço à direita). */
export function ProdutosDaLoja({ loja }: Props) {
  const [filtro, setFiltro] = useState<Filtro>(TODOS);
  const abas = abasDaLoja(loja);
  const idsCategorias = loja.categorias.map((c) => c.id_categoria);
  const visiveis = loja.produtos.filter((p) => passaNoFiltro(p, filtro, idsCategorias));

  return (
    <section aria-labelledby="titulo-produtos">
      <h2 id="titulo-produtos" className="somente-leitor-de-tela">
        Produtos
      </h2>

      {abas.length > 1 && (
        <div className={styles.barraAbas}>
          <div className={styles.abas} role="group" aria-label="Filtrar por categoria">
            {abas.map((aba) => {
              const ativa = aba.valor === filtro;
              return (
                <button
                  key={aba.valor}
                  type="button"
                  className={`${styles.aba} ${ativa ? styles.abaAtiva : ''}`}
                  aria-pressed={ativa}
                  onClick={() => setFiltro(aba.valor)}
                >
                  {aba.rotulo}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <ul className={styles.lista}>
        {visiveis.map((p, i) => (
          <li key={p.id_produto}>
            <ItemProduto produto={p} linkWhatsapp={loja.link_whatsapp} prioritario={i < FOTOS_PRIORITARIAS} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function ItemProduto({
  produto,
  linkWhatsapp,
  prioritario,
}: {
  produto: ProdutoPublico;
  linkWhatsapp: string | null;
  prioritario: boolean;
}) {
  const idTitulo = `produto-${produto.id_produto}`;
  const foto = produto.imagens[0]; // a API manda a principal primeiro

  return (
    <article className={styles.produto} aria-labelledby={idTitulo}>
      {foto ? (
        <img
          className={styles.foto}
          src={foto}
          alt={produto.nome}
          width={160}
          height={160}
          loading={prioritario ? 'eager' : 'lazy'}
          decoding="async"
        />
      ) : (
        <span className={`${styles.foto} ${styles.semFoto}`} aria-hidden="true">
          <IconeSacola tamanho={28} />
        </span>
      )}

      <div className={styles.texto}>
        <h3 id={idTitulo} className={styles.nome}>
          {produto.nome}
        </h3>
        {produto.descricao && <p className={styles.descricao}>{produto.descricao}</p>}
        {linkWhatsapp && (
          <a
            className={styles.pedir}
            href={linkDePedido(linkWhatsapp, produto)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Pedir pelo WhatsApp: ${produto.nome}`} // começa pelo texto visível (WCAG 2.5.3)
          >
            <IconeWhatsapp tamanho={16} />
            Pedir<span className={styles.textoLongo}> pelo WhatsApp</span>
          </a>
        )}
      </div>

      <p className={styles.preco}>{formatarPreco(produto.preco)}</p>
    </article>
  );
}
