/**
 * Configuração usada só no servidor (Server Components, generateMetadata, opengraph-image,
 * Server Actions). Não importe em componentes de cliente: API_URL_SERVIDOR não tem o prefixo
 * NEXT_PUBLIC_ e não existe no navegador.
 */

/**
 * Endereço absoluto da API, já com o prefixo /api, para chamadas feitas pelo servidor do Next.
 * Em produção (Vercel) o navegador chama /api no próprio domínio e o rewrite do next.config
 * repassa para cá; o servidor chama este endereço direto.
 */
export const API_URL_SERVIDOR = (process.env.API_URL_SERVIDOR ?? 'http://localhost:3001/api').replace(
  /\/+$/,
  '',
);
