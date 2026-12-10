'use server';

import { updateTag } from 'next/cache';
import { cookies } from 'next/headers';
import { API_URL_SERVIDOR } from '@/config/servidor';
import { COOKIE_SESSAO } from '@/lib/sessao-cookie';
import { slugValido, tagDaLoja } from '@/lib/slug';

/**
 * Expira na hora o cache da página pública da loja do usuário logado, para ele ver a alteração
 * ao clicar em "Visualizar". Só age com sessão válida: o slug vem da API (GET /negocio), não do
 * navegador. `slugsAnteriores` (link trocado) só é aceito depois dessa checagem.
 */
export async function atualizarPaginaPublica(slugsAnteriores: string[] = []): Promise<void> {
  const sessao = (await cookies()).get(COOKIE_SESSAO);
  if (!sessao) return;

  const resposta = await fetch(`${API_URL_SERVIDOR}/negocio`, {
    headers: { Accept: 'application/json', Cookie: `${COOKIE_SESSAO}=${sessao.value}` },
    cache: 'no-store',
  }).catch(() => null);
  if (!resposta?.ok) return;

  const { slug } = (await resposta.json()) as { slug: string };
  const slugs = new Set([slug, ...slugsAnteriores.slice(0, 5)]);
  for (const s of slugs) if (slugValido(s)) updateTag(tagDaLoja(s));
}
