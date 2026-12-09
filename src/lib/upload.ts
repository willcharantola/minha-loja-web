import { api, ErroApi } from '@/lib/api';
import type { FinalidadeArquivo, InstrucoesUpload } from '@/types/api';

export const TIPOS_IMAGEM = ['image/jpeg', 'image/png', 'image/webp'];
export const TAMANHO_MAXIMO_IMAGEM = 5 * 1024 * 1024;

/** Mesmas regras da API, para avisar antes de enviar. */
export function validarImagem(arquivo: File): string | null {
  if (!TIPOS_IMAGEM.includes(arquivo.type)) return 'Envie uma imagem JPG, PNG ou WEBP.';
  if (arquivo.size > TAMANHO_MAXIMO_IMAGEM) return 'A imagem pode ter no máximo 5 MB.';
  if (arquivo.size === 0) return 'O arquivo está vazio.';
  return null;
}

/**
 * Envia uma imagem e devolve a URL pública dela. Funciona com os dois drivers da API:
 * pede as instruções (POST /uploads/url) e faz o PUT onde a API mandar (na própria API
 * ou direto no S3, com URL pré-assinada).
 */
export async function enviarImagem(arquivo: File, finalidade: FinalidadeArquivo): Promise<string> {
  const erro = validarImagem(arquivo);
  if (erro) throw new ErroApi(400, erro);

  const instrucoes = await api<InstrucoesUpload>('/uploads/url', {
    metodo: 'POST',
    corpo: { finalidade, tipo_conteudo: arquivo.type, tamanho: arquivo.size },
  });

  let resposta: Response;
  try {
    resposta = await fetch(instrucoes.urlUpload, {
      method: instrucoes.metodo,
      headers: instrucoes.headers,
      body: arquivo,
      credentials: instrucoes.incluirCredenciais ? 'include' : 'omit',
    });
  } catch {
    throw new ErroApi(0, 'Não foi possível enviar a imagem. Verifique sua internet e tente novamente.');
  }
  if (!resposta.ok) {
    const dados = (await resposta.json().catch(() => null)) as { message?: string } | null;
    throw new ErroApi(
      resposta.status,
      dados?.message ?? 'Não foi possível enviar a imagem. Tente novamente.',
    );
  }
  return instrucoes.urlPublica;
}
