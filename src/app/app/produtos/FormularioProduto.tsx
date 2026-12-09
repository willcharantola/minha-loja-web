'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Botao } from '@/components/Botao/Botao';
import { Aviso } from '@/components/Cartao/Cartao';
import { CampoTexto } from '@/components/CampoTexto/CampoTexto';
import { IconeVoltar } from '@/components/Icones/Icones';
import { api, ErroApi } from '@/lib/api';
import { precoParaApi, precoParaCampo } from '@/lib/dinheiro';
import { useMensagemDeErro } from '@/lib/sessao';
import { enviarImagem, validarImagem } from '@/lib/upload';
import type { Categoria, CriarProduto, Produto } from '@/types/api';
import styles from './FormularioProduto.module.css';
import { GaleriaImagens, type ItemGaleria } from './GaleriaImagens';

export const MAXIMO_IMAGENS = 5;
const TAMANHO_MAXIMO_DESCRICAO = 1000;
const NOVA_CATEGORIA = '__nova__';

type Campo = 'nome' | 'preco' | 'descricao' | 'id_categoria';
type Erros = Partial<Record<Campo | 'nova_categoria', string>>;

/** Foto escolhida no cadastro de um produto novo, ainda não enviada. */
interface FotoPendente {
  id: string;
  arquivo: File;
  previa: string;
}

function mover<T>(lista: T[], indice: number, direcao: -1 | 1): T[] {
  const destino = indice + direcao;
  if (destino < 0 || destino >= lista.length) return lista;
  const nova = [...lista];
  [nova[indice], nova[destino]] = [nova[destino], nova[indice]];
  return nova;
}

/**
 * Cadastro (sem idProduto) e edição de produto. No cadastro, as fotos ficam guardadas no
 * navegador e são enviadas depois de criar o produto; na edição, cada ação nas fotos é
 * gravada na hora.
 */
export function FormularioProduto({ idProduto }: { idProduto?: number }) {
  const router = useRouter();
  const parametros = useSearchParams();
  const mensagemDeErro = useMensagemDeErro();
  const editando = idProduto !== undefined;

  const [carregado, setCarregado] = useState(!editando);
  const [erroCarga, setErroCarga] = useState<string | null>(null);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [produto, setProduto] = useState<Produto | null>(null);

  const [nome, setNome] = useState('');
  const [preco, setPreco] = useState('');
  const [descricao, setDescricao] = useState('');
  const [idCategoria, setIdCategoria] = useState('');
  const [visivel, setVisivel] = useState(true);
  const [novaCategoria, setNovaCategoria] = useState('');

  const [pendentes, setPendentes] = useState<FotoPendente[]>([]);
  const [enviandoFotos, setEnviandoFotos] = useState(false);
  const [erroFotos, setErroFotos] = useState<string | null>(
    parametros.get('erro') === 'imagens'
      ? 'O produto foi salvo, mas algumas fotos não foram enviadas. Tente adicioná-las novamente.'
      : null,
  );

  const [erros, setErros] = useState<Erros>({});
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [excluindo, setExcluindo] = useState(false);

  useEffect(() => {
    const carregar = async () => {
      const lista = await api<Categoria[]>('/categorias');
      setCategorias(lista);
      if (idProduto === undefined) return;
      const p = await api<Produto>(`/produtos/${idProduto}`);
      setProduto(p);
      setNome(p.nome);
      setPreco(precoParaCampo(p.preco));
      setDescricao(p.descricao ?? '');
      setIdCategoria(p.id_categoria === null ? '' : String(p.id_categoria));
      setVisivel(p.visivel);
      setCarregado(true);
    };
    carregar().catch((e: unknown) => setErroCarga(mensagemDeErro(e)));
  }, [idProduto, mensagemDeErro]);

  // Libera as prévias locais ao sair da página (só na desmontagem; a lista atual fica na ref).
  const pendentesRef = useRef(pendentes);
  useEffect(() => {
    pendentesRef.current = pendentes;
  }, [pendentes]);
  useEffect(() => () => pendentesRef.current.forEach((f) => URL.revokeObjectURL(f.previa)), []);

  // ------------------------------------------------------------------ dados do produto

  const validar = (): { corpo: CriarProduto } | null => {
    const novos: Erros = {};
    const precoApi = precoParaApi(preco);
    if (!nome.trim()) novos.nome = 'Informe o nome do produto.';
    else if (nome.trim().length > 100) novos.nome = 'O nome pode ter no máximo 100 caracteres.';
    if (!preco.trim()) novos.preco = 'Informe o preço.';
    else if (!precoApi) novos.preco = 'Informe um preço válido, ex.: 18,90.';
    if (descricao.length > TAMANHO_MAXIMO_DESCRICAO) {
      novos.descricao = `A descrição pode ter no máximo ${TAMANHO_MAXIMO_DESCRICAO} caracteres.`;
    }
    if (idCategoria === NOVA_CATEGORIA) novos.nova_categoria = 'Crie a categoria ou escolha outra.';
    setErros(novos);
    if (Object.keys(novos).length > 0 || !precoApi) return null;
    return {
      corpo: {
        nome: nome.trim(),
        preco: precoApi,
        descricao: descricao.trim() || null,
        id_categoria: idCategoria ? Number(idCategoria) : null,
        visivel,
      },
    };
  };

  const mostrarErro = (e: unknown) => {
    const mensagem = mensagemDeErro(e);
    if (e instanceof ErroApi && e.erros.length > 0) {
      const novos: Erros = {};
      for (const { campo, mensagens } of e.erros) novos[campo as Campo] = mensagens[0];
      setErros(novos);
    } else {
      setErroGeral(mensagem);
    }
  };

  const salvar = async () => {
    setErroGeral(null);
    setAviso(null);
    const validado = validar();
    if (!validado) return;
    setSalvando(true);
    try {
      if (editando) {
        const p = await api<Produto>(`/produtos/${idProduto}`, { metodo: 'PATCH', corpo: validado.corpo });
        setProduto(p);
        setAviso('Alterações salvas.');
        setSalvando(false);
        return;
      }
      const criado = await api<Produto>('/produtos', { metodo: 'POST', corpo: validado.corpo });
      try {
        // Em ordem: a primeira foto vira a principal.
        for (const foto of pendentes) {
          const url = await enviarImagem(foto.arquivo, 'produto');
          await api(`/produtos/${criado.id_produto}/imagens`, { metodo: 'POST', corpo: { url_imagem: url } });
        }
      } catch {
        router.replace(`/app/produtos/${criado.id_produto}?erro=imagens`);
        return;
      }
      router.push('/app');
    } catch (e) {
      mostrarErro(e);
      setSalvando(false);
    }
  };

  const excluir = async () => {
    if (!window.confirm(`Excluir o produto "${produto?.nome ?? nome}"? As fotos também serão apagadas.`))
      return;
    setExcluindo(true);
    try {
      await api(`/produtos/${idProduto}`, { metodo: 'DELETE' });
      router.replace('/app');
    } catch (e) {
      setErroGeral(mensagemDeErro(e));
      setExcluindo(false);
    }
  };

  const criarCategoria = async () => {
    const nomeCategoria = novaCategoria.trim();
    if (!nomeCategoria) return setErros((e) => ({ ...e, nova_categoria: 'Informe o nome da categoria.' }));
    try {
      const categoria = await api<Categoria>('/categorias', {
        metodo: 'POST',
        corpo: { nome: nomeCategoria },
      });
      setCategorias((lista) => [...lista, categoria]);
      setIdCategoria(String(categoria.id_categoria));
      setNovaCategoria('');
      setErros((e) => ({ ...e, nova_categoria: undefined }));
    } catch (e) {
      setErros((atual) => ({ ...atual, nova_categoria: mensagemDeErro(e) }));
    }
  };

  // ------------------------------------------------------------------ fotos

  const itensGaleria: ItemGaleria[] = editando
    ? (produto?.imagens ?? []).map((i) => ({ id: i.id_imagem, url: i.url_imagem, principal: i.principal }))
    : pendentes.map((f, i) => ({ id: f.id, url: f.previa, principal: i === 0 }));

  /** Ação nas fotos de um produto já salvo: grava na API e atualiza a tela. */
  const acaoFotos = async (acao: () => Promise<Produto>) => {
    setEnviandoFotos(true);
    setErroFotos(null);
    try {
      setProduto(await acao());
    } catch (e) {
      setErroFotos(mensagemDeErro(e));
    } finally {
      setEnviandoFotos(false);
    }
  };

  const adicionarFotos = (arquivos: File[]) => {
    const invalida = arquivos.map(validarImagem).find(Boolean);
    if (invalida) return setErroFotos(invalida);
    setErroFotos(null);
    if (!editando) {
      setPendentes((lista) => [
        ...lista,
        ...arquivos.map((arquivo) => ({
          id: crypto.randomUUID(),
          arquivo,
          previa: URL.createObjectURL(arquivo),
        })),
      ]);
      return;
    }
    void acaoFotos(async () => {
      let atualizado = produto!;
      for (const arquivo of arquivos) {
        const url = await enviarImagem(arquivo, 'produto');
        atualizado = await api<Produto>(`/produtos/${idProduto}/imagens`, {
          metodo: 'POST',
          corpo: { url_imagem: url },
        });
        setProduto(atualizado);
      }
      return atualizado;
    });
  };

  const removerFoto = (id: ItemGaleria['id']) => {
    if (!editando) {
      setPendentes((lista) => {
        const removida = lista.find((f) => f.id === id);
        if (removida) URL.revokeObjectURL(removida.previa);
        return lista.filter((f) => f.id !== id);
      });
      return;
    }
    void acaoFotos(() => api<Produto>(`/produtos/${idProduto}/imagens/${id}`, { metodo: 'DELETE' }));
  };

  const tornarPrincipal = (id: ItemGaleria['id']) => {
    if (!editando) {
      // No cadastro, a principal é a primeira: move a foto para o início.
      setPendentes((lista) => [...lista.filter((f) => f.id === id), ...lista.filter((f) => f.id !== id)]);
      return;
    }
    void acaoFotos(() =>
      api<Produto>(`/produtos/${idProduto}/imagens/${id}`, { metodo: 'PATCH', corpo: { principal: true } }),
    );
  };

  const moverFoto = (id: ItemGaleria['id'], direcao: -1 | 1) => {
    if (!editando) {
      setPendentes((lista) =>
        mover(
          lista,
          lista.findIndex((f) => f.id === id),
          direcao,
        ),
      );
      return;
    }
    const imagens = produto!.imagens;
    const ids = mover(
      imagens.map((i) => i.id_imagem),
      imagens.findIndex((i) => i.id_imagem === id),
      direcao,
    );
    void acaoFotos(() =>
      api<Produto>(`/produtos/${idProduto}/imagens/ordem`, { metodo: 'PUT', corpo: { ids } }),
    );
  };

  // ------------------------------------------------------------------ tela

  const titulo = editando ? 'Editar produto' : 'Novo produto';

  if (erroCarga) {
    return (
      <main className={styles.pagina}>
        <Aviso tipo="erro">{erroCarga}</Aviso>
        <Link href="/app" className={styles.voltar}>
          <IconeVoltar tamanho={20} /> Voltar
        </Link>
      </main>
    );
  }
  if (!carregado) {
    return (
      <main className={styles.pagina} aria-busy="true">
        <p>Carregando…</p>
      </main>
    );
  }

  return (
    <main className={styles.pagina}>
      <Link href="/app" className={styles.voltar}>
        <IconeVoltar tamanho={20} /> Voltar
      </Link>
      <h1 className={styles.titulo}>{titulo}</h1>

      <form
        className={styles.formulario}
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          void salvar();
        }}
      >
        {erroGeral && <Aviso tipo="erro">{erroGeral}</Aviso>}

        <GaleriaImagens
          itens={itensGaleria}
          maximo={MAXIMO_IMAGENS}
          ocupado={enviandoFotos || salvando}
          erro={erroFotos}
          aoAdicionar={adicionarFotos}
          aoRemover={removerFoto}
          aoTornarPrincipal={tornarPrincipal}
          aoMover={moverFoto}
        />

        <CampoTexto
          rotulo="Nome"
          placeholder="Ex.: Forminha para doces"
          maxLength={100}
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          erro={erros.nome}
        />

        <CampoTexto
          rotulo="Preço (R$)"
          inputMode="decimal"
          placeholder="0,00"
          value={preco}
          onChange={(e) => setPreco(e.target.value)}
          erro={erros.preco}
        />

        <div className={styles.campo}>
          <label htmlFor="descricao" className={styles.rotulo}>
            Descrição <span className={styles.opcional}>(opcional)</span>
          </label>
          <textarea
            id="descricao"
            className={`${styles.areaTexto} ${erros.descricao ? styles.comErro : ''}`}
            rows={4}
            maxLength={TAMANHO_MAXIMO_DESCRICAO}
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
            aria-invalid={erros.descricao ? true : undefined}
            aria-describedby="descricao-contador"
          />
          <p id="descricao-contador" className={styles.contador}>
            {descricao.length}/{TAMANHO_MAXIMO_DESCRICAO}
          </p>
          {erros.descricao && <p className={styles.erro}>{erros.descricao}</p>}
        </div>

        <div className={styles.campo}>
          <label htmlFor="categoria" className={styles.rotulo}>
            Categoria <span className={styles.opcional}>(opcional)</span>
          </label>
          <select
            id="categoria"
            className={`${styles.selecao} ${erros.id_categoria ? styles.comErro : ''}`}
            value={idCategoria}
            onChange={(e) => setIdCategoria(e.target.value)}
            aria-invalid={erros.id_categoria ? true : undefined}
          >
            <option value="">Sem categoria</option>
            {categorias.map((c) => (
              <option key={c.id_categoria} value={c.id_categoria}>
                {c.nome}
              </option>
            ))}
            <option value={NOVA_CATEGORIA}>+ Nova categoria…</option>
          </select>
          {erros.id_categoria && <p className={styles.erro}>{erros.id_categoria}</p>}
        </div>

        {idCategoria === NOVA_CATEGORIA && (
          <div className={styles.novaCategoria}>
            <CampoTexto
              rotulo="Nome da nova categoria"
              maxLength={50}
              value={novaCategoria}
              onChange={(e) => setNovaCategoria(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  void criarCategoria();
                }
              }}
              erro={erros.nova_categoria}
            />
            <Botao variante="contorno" onClick={() => void criarCategoria()}>
              Criar
            </Botao>
          </div>
        )}

        <label className={styles.interruptor}>
          <input type="checkbox" checked={visivel} onChange={(e) => setVisivel(e.target.checked)} />
          <span>
            <strong>Mostrar na página da loja</strong>
            <span className={styles.ajuda}>Desmarque para esconder o produto sem excluí-lo.</span>
          </span>
        </label>

        {aviso && <Aviso tipo="sucesso">{aviso}</Aviso>}

        <div className={styles.rodape}>
          <Botao type="submit" larguraTotal carregando={salvando}>
            {editando ? 'Salvar alterações' : 'Cadastrar produto'}
          </Botao>
          {editando && (
            <Botao
              variante="texto"
              className={styles.excluir}
              onClick={() => void excluir()}
              carregando={excluindo}
            >
              Excluir produto
            </Botao>
          )}
        </div>
      </form>
    </main>
  );
}
