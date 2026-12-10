import type { NextConfig } from 'next';

/** Endereço absoluto da API (com /api), visto pelo servidor do Next. Ver src/config/servidor.ts. */
const API_URL_SERVIDOR = process.env.API_URL_SERVIDOR?.replace(/\/+$/, '');

// Na Vercel, sem essa variável o rewrite apontaria para localhost: melhor falhar no build.
if (process.env.VERCEL && !API_URL_SERVIDOR) {
  throw new Error(
    'Defina API_URL_SERVIDOR (ex.: https://api.seudominio.com.br/api) nas variáveis da Vercel.',
  );
}

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,

  async rewrites() {
    return {
      // beforeFiles: /api/* vai sempre para a API, antes das rotas do app (ex.: /[slug]).
      beforeFiles: [
        {
          source: '/api/:path*',
          destination: `${API_URL_SERVIDOR ?? 'http://localhost:3001/api'}/:path*`,
        },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
};

export default nextConfig;
