'use client';

import { useEffect, useId, useState } from 'react';
import { Botao } from '@/components/Botao/Botao';
import { Aviso, Cartao } from '@/components/Cartao/Cartao';
import { IconeLink } from '@/components/Icones/Icones';
import { APP_URL } from '@/config/app';
import { avisarAlteracaoNaLoja } from '@/lib/alteracoes-loja';
import { api, ErroApi } from '@/lib/api';
import { useMensagemDeErro } from '@/lib/sessao';
import type { Negocio, SlugDisponivel } from '@/types/api';
import styles from './Ajustes.module.css';

const ESPERA_CONSULTA_MS = 400;

interface Props {
  negocio: Negocio;
  aoAtualizar: (negocio: Negocio) => void;
}

/** Endereço da loja (slug), com verificação de disponibilidade enquanto digita. */
export function SecaoLink({ negocio, aoAtualizar }: Props) {
  const id = useId();
  const mensagemDeErro = useMensagemDeErro();
  const [slug, setSlug] = useState(negocio.slug);
  const [consulta, setConsulta] = useState<SlugDisponivel | null>(null);
  const [resultado, setResultado] = useState<{ tipo: 'sucesso' | 'erro'; texto: string } | null>(null);
  const [salvando, setSalvando] = useState(false);

  const normalizado = slug.trim().toLowerCase();
  const alterado = normalizado !== negocio.slug;

  // Consulta a API depois que a pessoa para de digitar. A regra (formato, reservados, em uso)
  // fica toda na API; aqui só mostramos a mensagem dela.
  useEffect(() => {
    if (!alterado || !normalizado) return;
    const controle = new AbortController();
    const espera = setTimeout(() => {
      api<SlugDisponivel>(`/negocio/slug-disponivel?slug=${encodeURIComponent(normalizado)}`, {
        signal: controle.signal,
      })
        .then(setConsulta)
        .catch(() => undefined); // falha na consulta não impede salvar; a API valida de novo
    }, ESPERA_CONSULTA_MS);
    return () => {
      clearTimeout(espera);
      controle.abort();
    };
  }, [normalizado, alterado]);

  const consultaAtual = alterado && consulta?.slug === normalizado ? consulta : null;

  const salvar = async () => {
    setResultado(null);
    setSalvando(true);
    try {
      const atualizado = await api<Negocio>('/negocio', { metodo: 'PATCH', corpo: { slug: normalizado } });
      // O endereço antigo também sai do cache (passa a dar 404).
      avisarAlteracaoNaLoja({ slugAnterior: negocio.slug });
      aoAtualizar(atualizado);
      setSlug(atualizado.slug);
      setResultado({ tipo: 'sucesso', texto: 'Link atualizado. Lembre-se de divulgar o novo endereço.' });
    } catch (e) {
      const texto = e instanceof ErroApi ? (e.mensagensDoCampo('slug')[0] ?? e.message) : mensagemDeErro(e);
      setResultado({ tipo: 'erro', texto });
    } finally {
      setSalvando(false);
    }
  };

  const host = APP_URL.replace(/^https?:\/\//, '').replace(/\/+$/, '');
  const statusTexto = !alterado
    ? 'Este é o link atual da sua loja.'
    : consultaAtual
      ? consultaAtual.disponivel
        ? 'Disponível!'
        : consultaAtual.mensagem
      : 'Verificando…';

  return (
    <Cartao
      titulo="Link da loja"
      subtitulo="O endereço que você compartilha"
      icone={<IconeLink tamanho={24} />}
    >
      <form
        className={styles.formSecao}
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          void salvar();
        }}
      >
        <label htmlFor={id} className={styles.rotulo}>
          Endereço
        </label>
        <div className={styles.campoSlug}>
          <span className={styles.prefixoSlug} aria-hidden="true">
            {host}/
          </span>
          <input
            id={id}
            className={styles.entradaSlug}
            value={slug}
            maxLength={50}
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            onChange={(e) => {
              setSlug(e.target.value);
              setResultado(null);
            }}
            aria-describedby={`${id}-status`}
            aria-invalid={consultaAtual && !consultaAtual.disponivel ? true : undefined}
          />
        </div>
        <p
          id={`${id}-status`}
          className={consultaAtual && !consultaAtual.disponivel ? styles.erro : styles.ajuda}
          aria-live="polite"
        >
          {statusTexto}
        </p>
        {resultado && <Aviso tipo={resultado.tipo}>{resultado.texto}</Aviso>}
        <Botao
          type="submit"
          variante="contorno"
          carregando={salvando}
          disabled={!alterado || !normalizado || consultaAtual?.disponivel === false}
        >
          Salvar link
        </Botao>
      </form>
    </Cartao>
  );
}
