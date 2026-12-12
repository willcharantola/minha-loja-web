/* eslint-disable @next/next/no-img-element -- imagens do lojista vêm de domínio variável (ver CLAUDE.md) */
import Link from 'next/link';
import type { CSSProperties } from 'react';
import {
  IconeDinheiro,
  IconeEntrega,
  IconeInstagram,
  IconeLocal,
  IconeRelogio,
  IconeWhatsapp,
} from '@/components/Icones/Icones';
import { APP_NAME } from '@/config/app';
import { usuarioDoInstagram } from '@/lib/contato';
import { corDoTextoSobre } from '@/lib/cor';
import { formatarPreco } from '@/lib/dinheiro';
import type { Entrega, LojaPublica } from '@/types/api';
import styles from './Loja.module.css';
import { ProdutosDaLoja } from './ProdutosDaLoja';

/** Cor da loja como variável CSS, com o texto de maior contraste sobre ela. */
function estiloDaCor(cor: string | null): CSSProperties | undefined {
  if (!cor) return undefined; // usa o padrão de globals.css
  return {
    '--cor-destaque': cor,
    '--cor-texto-sobre-destaque': corDoTextoSobre(cor),
  } as CSSProperties;
}

export function Loja({ loja }: { loja: LojaPublica }) {
  const instagram = usuarioDoInstagram(loja.link_instagram);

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

      <main className={styles.conteudo}>
        {loja.produtos.length === 0 ? (
          <p className={styles.vazio}>Esta loja ainda não tem produtos à mostra. Volte em breve!</p>
        ) : (
          <ProdutosDaLoja loja={loja} />
        )}

        <Informacoes loja={loja} />
      </main>

      <footer className={styles.rodape}>
        Loja criada com <Link href="/">{APP_NAME}</Link>
      </footer>
    </div>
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
