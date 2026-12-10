/** Mesmo formato exigido pela API e pelo banco para o link da loja (clientes.negocio.slug). */
const FORMATO_SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const TAMANHO_MAXIMO_SLUG = 50;

/** Evita chamar a API com caminhos que nunca são lojas (ex.: /robots.txt). */
export function slugValido(slug: string): boolean {
  return slug.length <= TAMANHO_MAXIMO_SLUG && FORMATO_SLUG.test(slug);
}

/** Tag de cache da página pública de uma loja (expirada quando o lojista altera algo). */
export function tagDaLoja(slug: string): string {
  return `loja:${slug}`;
}
