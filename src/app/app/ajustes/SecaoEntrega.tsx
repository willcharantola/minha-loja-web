'use client';

import { useState } from 'react';
import { Botao } from '@/components/Botao/Botao';
import { Aviso, Cartao } from '@/components/Cartao/Cartao';
import { CampoTexto } from '@/components/CampoTexto/CampoTexto';
import { IconeEditar, IconeEntrega } from '@/components/Icones/Icones';
import { api, ErroApi } from '@/lib/api';
import { formatarPreco, precoParaApi, precoParaCampo } from '@/lib/dinheiro';
import { useMensagemDeErro } from '@/lib/sessao';
import type { Entrega, SalvarEntrega } from '@/types/api';
import styles from './Ajustes.module.css';

interface Props {
  entrega: Entrega;
  aoAtualizar: (entrega: Entrega) => void;
}

type Campo = 'valor' | 'horario_inicio' | 'horario_fim' | 'endereco' | 'observacoes';

/** Entregas: resumo (valor, horários, endereço) e edição. */
export function SecaoEntrega({ entrega, aoAtualizar }: Props) {
  const mensagemDeErro = useMensagemDeErro();
  const [editando, setEditando] = useState(false);
  const [fazEntrega, setFazEntrega] = useState(entrega.faz_entrega);
  const [valor, setValor] = useState(precoParaCampo(entrega.valor));
  const [inicio, setInicio] = useState(entrega.horario_inicio ?? '');
  const [fim, setFim] = useState(entrega.horario_fim ?? '');
  const [endereco, setEndereco] = useState(entrega.endereco ?? '');
  const [observacoes, setObservacoes] = useState(entrega.observacoes ?? '');
  const [erros, setErros] = useState<Partial<Record<Campo, string>>>({});
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  const abrir = () => {
    setFazEntrega(entrega.faz_entrega);
    setValor(precoParaCampo(entrega.valor));
    setInicio(entrega.horario_inicio ?? '');
    setFim(entrega.horario_fim ?? '');
    setEndereco(entrega.endereco ?? '');
    setObservacoes(entrega.observacoes ?? '');
    setErros({});
    setErroGeral(null);
    setEditando(true);
  };

  const salvar = async () => {
    const valorApi = valor.trim() ? precoParaApi(valor) : null;
    if (valor.trim() && !valorApi) return setErros({ valor: 'Informe um valor válido, ex.: 5,00.' });
    const corpo: SalvarEntrega = {
      faz_entrega: fazEntrega,
      valor: valorApi,
      horario_inicio: inicio || null,
      horario_fim: fim || null,
      endereco: endereco.trim() || null,
      observacoes: observacoes.trim() || null,
    };
    setSalvando(true);
    setErros({});
    setErroGeral(null);
    try {
      aoAtualizar(await api<Entrega>('/negocio/entrega', { metodo: 'PUT', corpo }));
      setEditando(false);
    } catch (e) {
      if (e instanceof ErroApi && e.erros.length > 0) {
        setErros(Object.fromEntries(e.erros.map((x) => [x.campo, x.mensagens[0]])));
      } else {
        setErroGeral(mensagemDeErro(e));
      }
    } finally {
      setSalvando(false);
    }
  };

  const horarios =
    entrega.horario_inicio && entrega.horario_fim
      ? `${entrega.horario_inicio} - ${entrega.horario_fim}`
      : (entrega.horario_inicio ?? entrega.horario_fim ?? 'Não informado');

  return (
    <Cartao
      titulo="Entregas"
      subtitulo="Valores, horários e retiradas"
      icone={<IconeEntrega tamanho={24} />}
      acao={
        !editando && (
          <button type="button" className={styles.botaoIcone} onClick={abrir} aria-label="Editar entregas">
            <IconeEditar tamanho={22} />
          </button>
        )
      }
    >
      {!editando ? (
        <dl className={styles.resumo}>
          <div>
            <dt>Entrega:</dt>
            <dd>{entrega.faz_entrega ? 'Sim' : 'Não faço entregas'}</dd>
          </div>
          {entrega.faz_entrega && (
            <div>
              <dt>Valor:</dt>
              <dd>{entrega.valor ? formatarPreco(entrega.valor) : 'Grátis'}</dd>
            </div>
          )}
          <div>
            <dt>Horários:</dt>
            <dd>{horarios}</dd>
          </div>
          <div>
            <dt>Endereço:</dt>
            <dd>{entrega.endereco ?? 'Não informado'}</dd>
          </div>
          {entrega.observacoes && (
            <div>
              <dt>Observações:</dt>
              <dd>{entrega.observacoes}</dd>
            </div>
          )}
        </dl>
      ) : (
        <form
          className={styles.formSecao}
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            void salvar();
          }}
        >
          <label className={styles.opcao}>
            <input type="checkbox" checked={fazEntrega} onChange={(e) => setFazEntrega(e.target.checked)} />
            Faço entregas
          </label>
          {fazEntrega && (
            <CampoTexto
              rotulo="Taxa de entrega (R$)"
              inputMode="decimal"
              placeholder="Vazio = grátis"
              value={valor}
              onChange={(e) => setValor(e.target.value)}
              erro={erros.valor}
            />
          )}
          <div className={styles.duasColunas}>
            <CampoTexto
              rotulo="Abre às"
              type="time"
              value={inicio}
              onChange={(e) => setInicio(e.target.value)}
              erro={erros.horario_inicio}
            />
            <CampoTexto
              rotulo="Fecha às"
              type="time"
              value={fim}
              onChange={(e) => setFim(e.target.value)}
              erro={erros.horario_fim}
            />
          </div>
          <CampoTexto
            rotulo="Endereço (para retirada)"
            maxLength={255}
            value={endereco}
            onChange={(e) => setEndereco(e.target.value)}
            erro={erros.endereco}
          />
          <CampoTexto
            rotulo="Observações"
            maxLength={255}
            placeholder="Ex.: entregamos só no centro"
            value={observacoes}
            onChange={(e) => setObservacoes(e.target.value)}
            erro={erros.observacoes}
          />
          {erroGeral && <Aviso tipo="erro">{erroGeral}</Aviso>}
          <div className={styles.botoesLinha}>
            <Botao variante="contorno" onClick={() => setEditando(false)} disabled={salvando}>
              Cancelar
            </Botao>
            <Botao type="submit" carregando={salvando}>
              Salvar
            </Botao>
          </div>
        </form>
      )}
    </Cartao>
  );
}
