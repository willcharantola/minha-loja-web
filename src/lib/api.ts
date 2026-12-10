import { API_URL } from '@/config/app';
import { alteraALoja, avisarAlteracaoNaLoja } from './alteracoes-loja';

/** Erro de campo no formato devolvido pela API. */
export interface ErroCampo {
  campo: string;
  mensagens: string[];
}

/** Erro da API no formato único `{ statusCode, message, erros? }`. */
export class ErroApi extends Error {
  constructor(
    readonly statusCode: number,
    message: string,
    readonly erros: ErroCampo[] = [],
  ) {
    super(message);
    this.name = 'ErroApi';
  }

  /** Mensagens de um campo específico (para exibir abaixo do input). */
  mensagensDoCampo(campo: string): string[] {
    return this.erros.find((e) => e.campo === campo)?.mensagens ?? [];
  }
}

const MENSAGEM_SEM_CONEXAO =
  'Não foi possível conectar ao servidor. Verifique sua internet e tente novamente.';

type Metodo = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

interface OpcoesRequisicao {
  metodo?: Metodo;
  corpo?: unknown;
  /** Cabeçalhos extras (ex.: repassar o cookie da sessão em Server Components). */
  headers?: Record<string, string>;
  signal?: AbortSignal;
}

/**
 * Chama a API enviando o cookie de sessão (credentials: 'include').
 * Lança ErroApi com a mensagem em português devolvida pela API.
 */
export async function api<T>(caminho: string, opcoes: OpcoesRequisicao = {}): Promise<T> {
  const { metodo = 'GET', corpo, headers = {}, signal } = opcoes;

  let resposta: Response;
  try {
    resposta = await fetch(`${API_URL}${caminho}`, {
      method: metodo,
      credentials: 'include',
      headers: {
        Accept: 'application/json',
        ...(corpo !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...headers,
      },
      body: corpo !== undefined ? JSON.stringify(corpo) : undefined,
      signal,
    });
  } catch (erro) {
    if (erro instanceof DOMException && erro.name === 'AbortError') throw erro;
    throw new ErroApi(0, MENSAGEM_SEM_CONEXAO);
  }

  // Alteração bem-sucedida em algo da página pública: avisa para atualizar o cache dela.
  if (resposta.ok && alteraALoja(metodo, caminho)) avisarAlteracaoNaLoja();

  if (resposta.status === 204) return undefined as T;

  const dados: unknown = await resposta.json().catch(() => null);

  if (!resposta.ok) {
    const erro = (dados ?? {}) as { message?: unknown; erros?: ErroCampo[] };
    const mensagem =
      typeof erro.message === 'string' && erro.message
        ? erro.message
        : 'Ocorreu um erro inesperado. Tente novamente em instantes.';
    throw new ErroApi(resposta.status, mensagem, Array.isArray(erro.erros) ? erro.erros : []);
  }

  return dados as T;
}
