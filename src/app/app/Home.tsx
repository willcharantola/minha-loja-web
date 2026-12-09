'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Aviso } from '@/components/Cartao/Cartao';
import { IconeEditar, IconeMais, IconeSacola } from '@/components/Icones/Icones';
import { api } from '@/lib/api';
import { useMensagemDeErro } from '@/lib/sessao';
import type { Categoria, Me, Negocio, ProdutoResumo } from '@/types/api';
import { AcoesLink } from './AcoesLink';
import styles from './Home.module.css';
import { ListaProdutos } from './ListaProdutos';

interface Dados {
  me: Me;
  negocio: Negocio;
  categorias: Categoria[];
  produtos: ProdutoResumo[];
}

/** Home da área logada (telas 5.4): capa, saudação, cartão da loja, link e produtos. */
export function Home() {
  const mensagemDeErro = useMensagemDeErro();
  const [dados, setDados] = useState<Dados | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      api<Me>('/me'),
      api<Negocio>('/negocio'),
      api<Categoria[]>('/categorias'),
      api<ProdutoResumo[]>('/produtos'),
    ])
      .then(([me, negocio, categorias, produtos]) => setDados({ me, negocio, categorias, produtos }))
      .catch((e: unknown) => setErro(mensagemDeErro(e)));
  }, [mensagemDeErro]);

  if (erro) {
    return (
      <main className={styles.estado}>
        <Aviso tipo="erro">{erro}</Aviso>
      </main>
    );
  }
  if (!dados) {
    return (
      <main className={styles.estado} aria-busy="true">
        <p>Carregando…</p>
      </main>
    );
  }

  const { me, negocio, categorias, produtos } = dados;
  const primeiroNome = me.nome.split(' ')[0];

  return (
    <main>
      <div className={styles.capa}>
        {negocio.url_capa && (
          // eslint-disable-next-line @next/next/no-img-element -- imagens do usuário, de domínio variável (local/S3)
          <img src={negocio.url_capa} alt="" className={styles.imagemCapa} />
        )}
        <h1 className={styles.saudacao}>
          <span className={styles.avatar} aria-hidden="true">
            {primeiroNome[0]?.toUpperCase()}
          </span>
          Olá, {primeiroNome}
        </h1>
      </div>

      <section className={styles.cartaoLoja} aria-label="Sua loja">
        {negocio.url_logo ? (
          // eslint-disable-next-line @next/next/no-img-element -- imagens do usuário
          <img src={negocio.url_logo} alt={`Logo de ${negocio.nome}`} className={styles.logo} />
        ) : (
          <span className={styles.logoVazia} aria-hidden="true">
            {negocio.nome[0]?.toUpperCase()}
          </span>
        )}
        <div className={styles.dadosLoja}>
          <h2 className={styles.nomeLoja}>{negocio.nome}</h2>
          <AcoesLink.Endereco slug={negocio.slug} />
        </div>
        <Link href="/app/ajustes" className={styles.editar} aria-label="Editar loja">
          <IconeEditar tamanho={24} />
        </Link>
      </section>

      <AcoesLink nome={negocio.nome} slug={negocio.slug} />

      <section className={styles.produtos} aria-labelledby="titulo-produtos">
        <h2 id="titulo-produtos" className={styles.tituloProdutos}>
          Seus produtos
        </h2>
        {produtos.length === 0 ? (
          <div className={styles.vazio}>
            <IconeSacola tamanho={96} className={styles.iconeVazio} />
            <p>Seus produtos cadastrados vão aparecer aqui.</p>
            <Link href="/app/produtos/novo" className={styles.botaoAdicionar}>
              Adicionar produtos
            </Link>
          </div>
        ) : (
          <>
            <ListaProdutos produtos={produtos} categorias={categorias} corBase={negocio.cor_base} />
            <Link href="/app/produtos/novo" className={styles.flutuante} aria-label="Adicionar produto">
              <IconeMais tamanho={28} />
            </Link>
          </>
        )}
      </section>
    </main>
  );
}
