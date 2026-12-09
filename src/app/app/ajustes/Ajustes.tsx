'use client';

import { useEffect, useState } from 'react';
import { Aviso } from '@/components/Cartao/Cartao';
import { api } from '@/lib/api';
import { useMensagemDeErro } from '@/lib/sessao';
import type { Categoria, FormaPagamento, Negocio } from '@/types/api';
import styles from './Ajustes.module.css';
import { SecaoCategorias } from './SecaoCategorias';
import { SecaoEntrega } from './SecaoEntrega';
import { SecaoIdentidade } from './SecaoIdentidade';
import { SecaoLink } from './SecaoLink';
import { SecaoPagamentos } from './SecaoPagamentos';

/** Ajustes da loja (tela 5.4): imagens, nome, contatos, cor, link, pagamentos, entregas e categorias. */
export function Ajustes() {
  const mensagemDeErro = useMensagemDeErro();
  const [negocio, setNegocio] = useState<Negocio | null>(null);
  const [formas, setFormas] = useState<FormaPagamento[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      api<Negocio>('/negocio'),
      api<FormaPagamento[]>('/formas-pagamento'),
      api<Categoria[]>('/categorias'),
    ])
      .then(([n, f, c]) => {
        setNegocio(n);
        setFormas(f);
        setCategorias(c);
      })
      .catch((e: unknown) => setErro(mensagemDeErro(e)));
  }, [mensagemDeErro]);

  if (erro) {
    return (
      <main className={styles.estado}>
        <Aviso tipo="erro">{erro}</Aviso>
      </main>
    );
  }
  if (!negocio) {
    return (
      <main className={styles.estado} aria-busy="true">
        <p>Carregando…</p>
      </main>
    );
  }

  return (
    <main className={styles.pagina}>
      <h1 className="somente-leitor-de-tela">Ajustes da loja</h1>
      <SecaoIdentidade negocio={negocio} aoAtualizar={setNegocio} />
      <div className={styles.secoes}>
        <SecaoLink negocio={negocio} aoAtualizar={setNegocio} />
        <SecaoPagamentos
          formas={formas}
          selecionadas={negocio.formas_pagamento}
          aoAtualizar={(ids) => setNegocio((n) => (n ? { ...n, formas_pagamento: ids } : n))}
        />
        <SecaoEntrega
          entrega={negocio.entrega}
          aoAtualizar={(entrega) => setNegocio((n) => (n ? { ...n, entrega } : n))}
        />
        <SecaoCategorias categorias={categorias} aoAtualizar={setCategorias} />
      </div>
    </main>
  );
}
