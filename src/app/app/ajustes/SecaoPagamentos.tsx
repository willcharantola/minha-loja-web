'use client';

import { useState } from 'react';
import { Aviso, Cartao } from '@/components/Cartao/Cartao';
import { IconeDinheiro } from '@/components/Icones/Icones';
import { api } from '@/lib/api';
import { useMensagemDeErro } from '@/lib/sessao';
import type { FormaPagamento } from '@/types/api';
import styles from './Ajustes.module.css';

interface Props {
  formas: FormaPagamento[];
  selecionadas: number[];
  aoAtualizar: (ids: number[]) => void;
}

/** Formas de pagamento aceitas. Cada marcação é salva na hora (como na tela). */
export function SecaoPagamentos({ formas, selecionadas, aoAtualizar }: Props) {
  const mensagemDeErro = useMensagemDeErro();
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  const alternar = async (id: number, marcada: boolean) => {
    const anteriores = selecionadas;
    const ids = marcada ? [...selecionadas, id] : selecionadas.filter((x) => x !== id);
    aoAtualizar(ids); // atualiza já; desfaz se a API recusar
    setErro(null);
    setSalvando(true);
    try {
      const r = await api<{ ids: number[] }>('/negocio/formas-pagamento', { metodo: 'PUT', corpo: { ids } });
      aoAtualizar(r.ids);
    } catch (e) {
      aoAtualizar(anteriores);
      setErro(mensagemDeErro(e));
    } finally {
      setSalvando(false);
    }
  };

  return (
    <Cartao titulo="Pagamentos" subtitulo="Formas de pagamento" icone={<IconeDinheiro tamanho={24} />}>
      <fieldset className={styles.grupoOpcoes} aria-busy={salvando}>
        <legend className="somente-leitor-de-tela">Formas de pagamento aceitas</legend>
        {formas.map((f) => (
          <label key={f.id_forma_pagamento} className={styles.opcao}>
            <input
              type="checkbox"
              checked={selecionadas.includes(f.id_forma_pagamento)}
              onChange={(e) => void alternar(f.id_forma_pagamento, e.target.checked)}
            />
            {f.nome}
          </label>
        ))}
      </fieldset>
      {erro && <Aviso tipo="erro">{erro}</Aviso>}
    </Cartao>
  );
}
