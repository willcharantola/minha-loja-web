/* eslint-disable @next/next/no-img-element -- imagens do lojista vêm de domínio variável (ver CLAUDE.md) */
import Link from 'next/link';
import type { CSSProperties } from 'react';
import {
  IconeDinheiro,
  IconeEntrega,
  IconeInstagram,
  IconeLocal,
  IconeRelogio,
  IconeSacola,
  IconeWhatsapp,
} from '@/components/Icones/Icones';
import { APP_NAME } from '@/config/app';
import { linkDePedido, usuarioDoInstagram } from '@/lib/contato';
import { corDoTextoSobre } from '@/lib/cor';
import { formatarPreco } from '@/lib/dinheiro';
import type { Entrega, LojaPublica, ProdutoPublico } from '@/types/api';
import styles from './Loja.module.css';

/** Quantos produtos do topo carregam a foto na hora (o resto, ao rolar). */
const FOTOS_PRIORITARIAS = 2;

interface Grupo {
  id: string;
  titulo: string;
  produtos: ProdutoPublico[];
}

/** Uma seção por categoria (na ordem do lojista) e "Outros" para os sem categoria. */
export function agruparProdutos(loja: LojaPublica): Grupo[] {
  const grupos: Grupo[] = loja.categorias.map((c) => ({
    id: `categoria-${c.id_categoria}`,
    titulo: c.nome,
    produtos: loja.produtos.filter((p) => p.id_categoria === c.id_categoria),
  }));
  const semCategoria = loja.produtos.filter(
    (p) => !grupos.some((g) => g.produtos.includes(p)), // inclui categoria sem produtos visíveis
  );
  if (semCategoria.length > 0) {
    grupos.push({ id: 'outros', titulo: grupos.length > 0 ? 'Outros' : 'Produtos', produtos: semCategoria });
  }
  return grupos.filter((g) => g.produtos.length > 0);
}

/** Cor da loja como variável CSS, com o texto de maior contraste sobre ela. */
function estiloDaCor(cor: string | null): CSSProperties | undefined {
  if (!cor) return undefined; // usa o padrão de globals.css
  return {
    '--cor-destaque': cor,
    '--cor-texto-sobre-destaque': corDoTextoSobre(cor),
  } as CSSProperties;
}

export function Loja({ loja }: { loja: LojaPublica }) {
  const grupos = agruparProdutos(loja);
  const instagram = usuarioDoInstagram(loja.link_instagram);
  let posicao = 0; // para priorizar as fotos dos primeiros produtos

  return (
    <div className={styles.pagina} style={estiloDaCor(loja.cor_base)}>
      <header className={styles.cabecalho}>
        {loja.url_capa ? (
          <img className={styles.capa} src={loja.url_capa} alt="" fetchPriority="high" />
        ) : (
          <div className={styles.capaPadrao} />
        )}
        <div className={styles.identidade}>
          {loja.url_logo ? (
            <img className={styles.logo} src={loja.url_logo} alt={`Logo de ${loja.nome}`} />
          ) : (
            <span className={`${styles.logo} ${styles.logoInicial}`} aria-hidden="true">
              {loja.nome.trim().charAt(0).toUpperCase()}
            </span>
          )}
          <h1 className={styles.nome}>{loja.nome}</h1>
          <p className={styles.tipo}>{loja.tipo_negocio}</p>

          {(loja.link_whatsapp || instagram) && (
            <div className={styles.contatos}>
              {loja.link_whatsapp && (
                <a
                  className={styles.botaoDestaque}
                  href={loja.link_whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <IconeWhatsapp tamanho={20} />
                  WhatsApp
                </a>
              )}
              {loja.link_instagram && (
                <a
                  className={styles.botaoContorno}
                  href={loja.link_instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Instagram ${instagram}`}
                >
                  <IconeInstagram tamanho={20} />
                  {instagram}
                </a>
              )}
            </div>
          )}
        </div>
      </header>

      {grupos.length > 1 && (
        <nav className={styles.navCategorias} aria-label="Categorias">
          <ul>
            {grupos.map((g) => (
              <li key={g.id}>
                <a href={`#${g.id}`}>{g.titulo}</a>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <main className={styles.conteudo}>
        {grupos.length === 0 ? (
          <p className={styles.vazio}>Esta loja ainda não tem produtos à mostra. Volte em breve!</p>
        ) : (
          grupos.map((g) => (
            <section key={g.id} id={g.id} className={styles.grupo} aria-labelledby={`titulo-${g.id}`}>
              <h2 id={`titulo-${g.id}`} className={styles.tituloGrupo}>
                {g.titulo}
              </h2>
              <ul className={styles.produtos}>
                {g.produtos.map((p) => (
                  <li key={p.id_produto}>
                    <CartaoProduto
                      produto={p}
                      linkWhatsapp={loja.link_whatsapp}
                      prioritario={posicao++ < FOTOS_PRIORITARIAS}
                    />
                  </li>
                ))}
              </ul>
            </section>
          ))
        )}

        <Informacoes loja={loja} />
      </main>

      <footer className={styles.rodape}>
        Loja criada com <Link href="/">{APP_NAME}</Link>
      </footer>
    </div>
  );
}

function CartaoProduto({
  produto,
  linkWhatsapp,
  prioritario,
}: {
  produto: ProdutoPublico;
  linkWhatsapp: string | null;
  prioritario: boolean;
}) {
  const idTitulo = `produto-${produto.id_produto}`;
  const { imagens } = produto;

  return (
    <article className={styles.produto} aria-labelledby={idTitulo}>
      {imagens.length === 0 ? (
        <div className={styles.semFoto}>
          <IconeSacola tamanho={40} />
        </div>
      ) : (
        <div className={styles.fotos}>
          <div
            className={styles.galeria}
            // Com várias fotos a faixa rola para o lado; com foco, rola pelo teclado.
            {...(imagens.length > 1
              ? { role: 'region', 'aria-label': `Fotos de ${produto.nome}`, tabIndex: 0 }
              : {})}
          >
            {imagens.map((url, i) => (
              <img
                key={url}
                src={url}
                alt={i === 0 ? produto.nome : `${produto.nome}, foto ${i + 1}`}
                width={600}
                height={450}
                loading={prioritario && i === 0 ? 'eager' : 'lazy'}
                decoding="async"
              />
            ))}
          </div>
          {imagens.length > 1 && (
            <span className={styles.contadorFotos} aria-hidden="true">
              {imagens.length} fotos ›
            </span>
          )}
        </div>
      )}

      <div className={styles.corpoProduto}>
        <h3 id={idTitulo} className={styles.nomeProduto}>
          {produto.nome}
        </h3>
        <p className={styles.preco}>{formatarPreco(produto.preco)}</p>
        {produto.descricao && <p className={styles.descricao}>{produto.descricao}</p>}
        {linkWhatsapp && (
          <div className={styles.acoesProduto}>
            <a
              className={`${styles.botaoDestaque} ${styles.botaoPedido}`}
              href={linkDePedido(linkWhatsapp, produto)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Pedir pelo WhatsApp: ${produto.nome}`} // começa pelo texto visível (WCAG 2.5.3)
            >
              <IconeWhatsapp tamanho={20} />
              Pedir pelo WhatsApp
            </a>
          </div>
        )}
      </div>
    </article>
  );
}

/** "Das 13:00 às 21:00", "A partir das 13:00", "Até as 21:00" ou null. */
export function textoHorario(entrega: Entrega): string | null {
  const { horario_inicio: inicio, horario_fim: fim } = entrega;
  if (inicio && fim) return `Das ${inicio} às ${fim}`;
  if (inicio) return `A partir das ${inicio}`;
  if (fim) return `Até as ${fim}`;
  return null;
}

function Informacoes({ loja }: { loja: LojaPublica }) {
  const { entrega, formas_pagamento: formas } = loja;
  const horario = textoHorario(entrega);
  const taxa = entrega.valor && Number(entrega.valor) > 0 ? formatarPreco(entrega.valor) : null;

  return (
    <section className={styles.informacoes} aria-labelledby="titulo-informacoes">
      <h2 id="titulo-informacoes" className={styles.tituloGrupo}>
        Como comprar
      </h2>
      <div className={styles.cartoesInfo}>
        <div className={styles.cartaoInfo}>
          <h3>
            <IconeEntrega tamanho={20} />
            Entrega e retirada
          </h3>
          <ul className={styles.listaInfo}>
            <li>
              {entrega.faz_entrega
                ? taxa
                  ? `Fazemos entregas (taxa de ${taxa}).`
                  : 'Fazemos entregas, sem taxa.'
                : 'Não fazemos entregas.'}
            </li>
            {horario && (
              <li>
                <IconeRelogio tamanho={16} />
                {horario}
              </li>
            )}
            {entrega.endereco && (
              <li>
                <IconeLocal tamanho={16} />
                Retirada: {entrega.endereco}
              </li>
            )}
            {entrega.observacoes && <li>{entrega.observacoes}</li>}
          </ul>
        </div>

        {formas.length > 0 && (
          <div className={styles.cartaoInfo}>
            <h3>
              <IconeDinheiro tamanho={20} />
              Formas de pagamento
            </h3>
            <ul className={styles.etiquetas}>
              {formas.map((f) => (
                <li key={f.id_forma_pagamento}>{f.nome}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}

/** Aparece só enquanto a loja ainda não está no cache. */
export function EsqueletoLoja() {
  return (
    <div className={styles.pagina} aria-busy="true" aria-label="Carregando a loja">
      <div className={styles.capaPadrao} />
      <div className={styles.identidade}>
        <span className={`${styles.logo} ${styles.esqueleto}`} />
        <span className={`${styles.linhaEsqueleto} ${styles.esqueleto}`} />
        <span className={`${styles.linhaEsqueleto} ${styles.linhaCurta} ${styles.esqueleto}`} />
      </div>
    </div>
  );
}
