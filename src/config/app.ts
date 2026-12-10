/**
 * Configuração pública do app. "Minha Loja" é um nome provisório: troque em
 * NEXT_PUBLIC_APP_NAME (ou no valor padrão abaixo) — é o ÚNICO lugar onde o nome aparece.
 */
export const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME ?? 'Minha Loja';

/** Endereço do front (usado para montar o link público: APP_URL/slug). */
export const APP_URL = (process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000').replace(/\/+$/, '');

/**
 * Endereço da API usado pelo NAVEGADOR, já com o prefixo /api. Em produção: "/api" (mesmo domínio;
 * o rewrite do next.config repassa para API_URL_SERVIDOR). No servidor use src/config/servidor.ts.
 */
export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api').replace(/\/+$/, '');
