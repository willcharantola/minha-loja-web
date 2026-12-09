'use client';

import { useState } from 'react';
import { IconeAbrir, IconeCompartilhar, IconeCopiar } from '@/components/Icones/Icones';
import { APP_URL } from '@/config/app';
import styles from './AcoesLink.module.css';

export const urlDaLoja = (slug: string) => `${APP_URL.replace(/\/+$/, '')}/${slug}`;
const semProtocolo = (url: string) => url.replace(/^https?:\/\//, '');

async function copiar(texto: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(texto);
    return true;
  } catch {
    return false;
  }
}

/** Botões Copiar link, Visualizar e Compartilhar (Web Share API, com cópia como alternativa). */
export function AcoesLink({ nome, slug }: { nome: string; slug: string }) {
  const url = urlDaLoja(slug);
  const [aviso, setAviso] = useState('');

  const copiarLink = async () => {
    setAviso(
      (await copiar(url)) ? 'Link copiado!' : `Não foi possível copiar. Seu link: ${semProtocolo(url)}`,
    );
  };

  const compartilhar = async () => {
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: nome, text: `Conheça ${nome}!`, url });
        return;
      } catch (e) {
        if (e instanceof DOMException && e.name === 'AbortError') return; // usuário cancelou
      }
    }
    await copiarLink();
  };

  return (
    <div className={styles.acoes}>
      <div className={styles.botoes}>
        <button type="button" className={styles.botao} onClick={() => void copiarLink()}>
          <IconeCopiar tamanho={20} />
          Copiar link
        </button>
        <a href={`/${slug}`} target="_blank" rel="noopener" className={styles.botao}>
          <IconeAbrir tamanho={20} />
          Visualizar
          <span className="somente-leitor-de-tela"> (abre em nova aba)</span>
        </a>
        <button type="button" className={styles.botao} onClick={() => void compartilhar()}>
          <IconeCompartilhar tamanho={20} />
          Compartilhar
        </button>
      </div>
      <p className={styles.aviso} role="status">
        {aviso}
      </p>
    </div>
  );
}

/** Endereço da loja em texto (sem https://). */
AcoesLink.Endereco = function Endereco({ slug }: { slug: string }) {
  return <p className={styles.endereco}>{semProtocolo(urlDaLoja(slug))}</p>;
};
