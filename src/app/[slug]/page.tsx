import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { Suspense } from 'react';
import { APP_NAME } from '@/config/app';
import { buscarPaginaPublica } from '@/lib/loja-publica';
import type { LojaPublica } from '@/types/api';
import { EsqueletoLoja, Loja } from './Loja';
import { LojaIndisponivel } from './LojaIndisponivel';

/** Texto de prévia (Google, WhatsApp, Instagram). */
function descricaoDaLoja(loja: LojaPublica): string {
  const exemplos = loja.produtos
    .slice(0, 3)
    .map((p) => p.nome)
    .join(', ');
  const base = `${loja.tipo_negocio}. Veja os produtos e faça seu pedido pelo WhatsApp.`;
  return exemplos ? `${base} ${exemplos} e mais.` : base;
}

/**
 * Com Cache Components, uma rota dinâmica só vira HTML estático depois da primeira visita (ISR) se
 * tiver ao menos um exemplo aqui. O exemplo não é um slug válido: no build ele vira 404 sem chamar
 * a API (o build não depende da API no ar) e nunca colide com uma loja de verdade.
 */
export function generateStaticParams() {
  return [{ slug: '_exemplo' }];
}

export async function generateMetadata({ params }: PageProps<'/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const pagina = await buscarPaginaPublica(slug.toLowerCase());
  if (!pagina) notFound();
  if (!pagina.loja) return { title: 'Loja indisponível', robots: { index: false } };

  const { loja } = pagina;
  const descricao = descricaoDaLoja(loja);
  return {
    title: { absolute: loja.nome },
    description: descricao,
    alternates: { canonical: `/${loja.slug}` },
    openGraph: {
      type: 'website',
      locale: 'pt_BR',
      siteName: APP_NAME,
      title: loja.nome,
      description: descricao,
      url: `/${loja.slug}`,
    },
    twitter: { card: 'summary_large_image', title: loja.nome, description: descricao },
  };
}

async function ConteudoLoja({ params }: Pick<PageProps<'/[slug]'>, 'params'>) {
  const { slug } = await params;
  const minusculo = slug.toLowerCase();
  // Normalmente o proxy já redirecionou (308); aqui é só uma garantia.
  if (slug !== minusculo) permanentRedirect(`/${minusculo}`);

  const pagina = await buscarPaginaPublica(minusculo);
  if (!pagina) notFound();
  if (!pagina.disponivel || !pagina.loja) return <LojaIndisponivel />;
  return <Loja loja={pagina.loja} />;
}

/**
 * Página pública da loja. Os dados vêm do cache (60 s, expirado na hora quando o lojista altera
 * algo); o esqueleto aparece só enquanto uma loja ainda não está no cache.
 */
export default function PaginaPublicaDaLoja({ params }: PageProps<'/[slug]'>) {
  return (
    <Suspense fallback={<EsqueletoLoja />}>
      <ConteudoLoja params={params} />
    </Suspense>
  );
}
