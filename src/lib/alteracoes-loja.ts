/**
 * Aviso (no navegador) de que o lojista alterou algo que aparece na página pública.
 * O `api()` avisa sozinho a cada alteração bem-sucedida; o layout do /app ouve e pede ao
 * servidor para expirar o cache da página pública (src/app/app/AtualizadorPaginaPublica.tsx).
 */

const EVENTO = 'loja-alterada';

export interface DetalheAlteracao {
  /** Ao trocar o link, o slug antigo também precisa sair do cache. */
  slugAnterior?: string;
}

/** Caminhos da API cujas alterações mudam a página pública. */
const CAMINHOS_DA_LOJA = /^\/(negocio|produtos|categorias)(\/|$)/;

export function alteraALoja(metodo: string, caminho: string): boolean {
  return metodo !== 'GET' && CAMINHOS_DA_LOJA.test(caminho);
}

export function avisarAlteracaoNaLoja(detalhe: DetalheAlteracao = {}): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<DetalheAlteracao>(EVENTO, { detail: detalhe }));
}

/** Devolve a função que para de ouvir. */
export function ouvirAlteracoesNaLoja(callback: (detalhe: DetalheAlteracao) => void): () => void {
  const ouvinte = (e: Event) => callback((e as CustomEvent<DetalheAlteracao>).detail ?? {});
  window.addEventListener(EVENTO, ouvinte);
  return () => window.removeEventListener(EVENTO, ouvinte);
}
