import type { MetadataRoute } from 'next';

/** Buscadores podem ler o site e as lojas; a área logada e o painel ficam de fora. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/app', '/admin'] },
  };
}
