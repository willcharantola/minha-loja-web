'use client';

import { useState } from 'react';
import { Botao } from '@/components/Botao/Botao';
import { Aviso, Cartao } from '@/components/Cartao/Cartao';
import { CampoTexto } from '@/components/CampoTexto/CampoTexto';
import {
  IconeEditar,
  IconeEtiqueta,
  IconeLixeira,
  IconeSetaBaixo,
  IconeSetaCima,
} from '@/components/Icones/Icones';
import { api, ErroApi } from '@/lib/api';
import { useMensagemDeErro } from '@/lib/sessao';
import type { Categoria } from '@/types/api';
import styles from './Ajustes.module.css';

interface Props {
  categorias: Categoria[];
  aoAtualizar: (categorias: Categoria[]) => void;
}

const erroDoNome = (e: unknown, padrao: (e: unknown) => string) =>
  e instanceof ErroApi ? (e.mensagensDoCampo('nome')[0] ?? e.message) : padrao(e);

/** Categorias (as abas da loja): criar, renomear, reordenar e excluir. */
export function SecaoCategorias({ categorias, aoAtualizar }: Props) {
  const mensagemDeErro = useMensagemDeErro();
  const [nova, setNova] = useState('');
  const [erroNova, setErroNova] = useState<string | null>(null);
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [nomeEdicao, setNomeEdicao] = useState('');
  const [erroEdicao, setErroEdicao] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);

  const executar = async (acao: () => Promise<void>) => {
    setOcupado(true);
    setErro(null);
    try {
      await acao();
    } finally {
      setOcupado(false);
    }
  };

  const criar = () =>
    executar(async () => {
      if (!nova.trim()) return setErroNova('Informe o nome da categoria.');
      try {
        const c = await api<Categoria>('/categorias', { metodo: 'POST', corpo: { nome: nova.trim() } });
        aoAtualizar([...categorias, c]);
        setNova('');
        setErroNova(null);
      } catch (e) {
        setErroNova(erroDoNome(e, mensagemDeErro));
      }
    });

  const renomear = (id: number) =>
    executar(async () => {
      if (!nomeEdicao.trim()) return setErroEdicao('Informe o nome da categoria.');
      try {
        const c = await api<Categoria>(`/categorias/${id}`, {
          metodo: 'PATCH',
          corpo: { nome: nomeEdicao.trim() },
        });
        aoAtualizar(categorias.map((x) => (x.id_categoria === id ? c : x)));
        setEditandoId(null);
      } catch (e) {
        setErroEdicao(erroDoNome(e, mensagemDeErro));
      }
    });

  const mover = (indice: number, direcao: -1 | 1) =>
    executar(async () => {
      const ids = categorias.map((c) => c.id_categoria);
      [ids[indice], ids[indice + direcao]] = [ids[indice + direcao], ids[indice]];
      try {
        aoAtualizar(await api<Categoria[]>('/categorias/ordem', { metodo: 'PUT', corpo: { ids } }));
      } catch (e) {
        setErro(mensagemDeErro(e));
      }
    });

  const excluir = (c: Categoria) => {
    const aviso =
      c.total_produtos > 0
        ? `Excluir a categoria "${c.nome}"? Os ${c.total_produtos} produtos dela ficarão sem categoria.`
        : `Excluir a categoria "${c.nome}"?`;
    if (!window.confirm(aviso)) return;
    void executar(async () => {
      try {
        await api(`/categorias/${c.id_categoria}`, { metodo: 'DELETE' });
        aoAtualizar(categorias.filter((x) => x.id_categoria !== c.id_categoria));
      } catch (e) {
        setErro(mensagemDeErro(e));
      }
    });
  };

  return (
    <Cartao titulo="Categorias" subtitulo="As abas da sua loja" icone={<IconeEtiqueta tamanho={24} />}>
      {categorias.length === 0 ? (
        <p className={styles.ajuda}>Nenhuma categoria ainda. Ex.: Casamentos, Aniversários.</p>
      ) : (
        <ul className={styles.listaCategorias} aria-busy={ocupado}>
          {categorias.map((c, i) => (
            <li key={c.id_categoria} className={styles.categoria}>
              {editandoId === c.id_categoria ? (
                <form
                  className={styles.edicaoCategoria}
                  noValidate
                  onSubmit={(e) => {
                    e.preventDefault();
                    void renomear(c.id_categoria);
                  }}
                >
                  <CampoTexto
                    rotulo={`Novo nome de "${c.nome}"`}
                    maxLength={50}
                    value={nomeEdicao}
                    onChange={(e) => setNomeEdicao(e.target.value)}
                    erro={erroEdicao}
                    autoFocus
                  />
                  <div className={styles.botoesLinha}>
                    <Botao variante="contorno" onClick={() => setEditandoId(null)}>
                      Cancelar
                    </Botao>
                    <Botao type="submit" carregando={ocupado}>
                      Salvar
                    </Botao>
                  </div>
                </form>
              ) : (
                <>
                  <span className={styles.nomeCategoria}>
                    {c.nome}
                    <span className={styles.ajuda}>
                      {c.total_produtos === 1 ? '1 produto' : `${c.total_produtos} produtos`}
                    </span>
                  </span>
                  <button
                    type="button"
                    className={styles.botaoIcone}
                    onClick={() => void mover(i, -1)}
                    disabled={i === 0 || ocupado}
                    aria-label={`Subir ${c.nome}`}
                  >
                    <IconeSetaCima tamanho={18} />
                  </button>
                  <button
                    type="button"
                    className={styles.botaoIcone}
                    onClick={() => void mover(i, 1)}
                    disabled={i === categorias.length - 1 || ocupado}
                    aria-label={`Descer ${c.nome}`}
                  >
                    <IconeSetaBaixo tamanho={18} />
                  </button>
                  <button
                    type="button"
                    className={styles.botaoIcone}
                    onClick={() => {
                      setEditandoId(c.id_categoria);
                      setNomeEdicao(c.nome);
                      setErroEdicao(null);
                    }}
                    disabled={ocupado}
                    aria-label={`Renomear ${c.nome}`}
                  >
                    <IconeEditar tamanho={18} />
                  </button>
                  <button
                    type="button"
                    className={`${styles.botaoIcone} ${styles.perigo}`}
                    onClick={() => excluir(c)}
                    disabled={ocupado}
                    aria-label={`Excluir ${c.nome}`}
                  >
                    <IconeLixeira tamanho={18} />
                  </button>
                </>
              )}
            </li>
          ))}
        </ul>
      )}

      <form
        className={styles.novaCategoria}
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          void criar();
        }}
      >
        <CampoTexto
          rotulo="Nova categoria"
          maxLength={50}
          placeholder="Ex.: Casamentos"
          value={nova}
          onChange={(e) => setNova(e.target.value)}
          erro={erroNova}
        />
        <Botao type="submit" variante="contorno" disabled={ocupado}>
          Adicionar
        </Botao>
      </form>
      {erro && <Aviso tipo="erro">{erro}</Aviso>}
    </Cartao>
  );
}
