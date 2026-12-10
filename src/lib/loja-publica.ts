import { cacheLife, cacheTag } from 'next/cache';
import { API_URL_SERVIDOR } from '@/config/servidor';
import type { PaginaPublica } from '@/types/api';
import { slugValido, tagDaLoja } from './slug';

/**
 * Dados da página pública (lado do servidor). Ficam em cache por 60 s e são expirados na hora
 * quando o lojista altera algo no /app (ver src/app/app/acoes.ts).
 * Devolve null se a loja não existe; lança erro se a API falhar (o erro não entra no cache).
 */
export async function buscarPaginaPublica(slug: string): Promise<PaginaPublica | null> {
  'use cache';
  cacheLife({ stale: 60, revalidate: 60, expire: 3600 });
  cacheTag(tagDaLoja(slug));

  if (!slugValido(slug)) return null;
  const resposta = await fetch(`${API_URL_SERVIDOR}/publico/${slug}`, {
    headers: { Accept: 'application/json' },
  });
  if (resposta.status === 404) return null;
  if (!resposta.ok) throw new Error(`A API respondeu ${resposta.status} para /publico/${slug}`);
  return (await resposta.json()) as PaginaPublica;
}
