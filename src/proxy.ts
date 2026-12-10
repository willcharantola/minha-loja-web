import { NextResponse, type NextRequest } from 'next/server';
import { COOKIE_SESSAO } from '@/lib/sessao-cookie';

/** Link de loja digitado com maiúsculas (/Thethe-Forminhas): um único segmento, sem ponto. */
const SLUG_COM_MAIUSCULAS = /^\/[^/.]*[A-Z][^/.]*$/;

/**
 * 1. Links de loja com maiúsculas vão para o endereço em minúsculas (308), como os slugs são
 *    gravados. Feito aqui, e não na página, para responder com um redirecionamento de verdade
 *    (a página é transmitida aos poucos e só conseguiria redirecionar pelo navegador).
 * 2. Checagem otimista das rotas /app/*: sem o cookie de sessão, manda para /entrar.
 *    Quem garante a sessão de verdade é a API (o cookie é httpOnly e assinado); se ele for
 *    inválido ou expirado, a página recebe 401 da API e também leva para /entrar.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname !== '/app' && !pathname.startsWith('/app/')) {
    if (!SLUG_COM_MAIUSCULAS.test(pathname)) return NextResponse.next();
    const url = request.nextUrl.clone();
    url.pathname = pathname.toLowerCase();
    return NextResponse.redirect(url, 308);
  }

  if (request.cookies.has(COOKIE_SESSAO)) return NextResponse.next();

  const url = request.nextUrl.clone();
  url.pathname = '/entrar';
  url.search = '';
  url.searchParams.set('redirecionar', pathname);
  return NextResponse.redirect(url);
}

export const config = {
  // O último padrão só casa caminhos com alguma letra maiúscula (links de loja digitados assim).
  matcher: ['/app', '/app/:path*', '/([^/.]*[A-Z][^/.]*)'],
};
