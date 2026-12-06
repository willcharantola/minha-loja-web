import { NextResponse, type NextRequest } from 'next/server';

/**
 * Nome do cookie de sessão definido pela API (minha-loja-api/src/auth/sessao.ts).
 * Os dois projetos não compartilham código: se mudar lá, mude aqui.
 */
const COOKIE_SESSAO = 'sessao';

/**
 * Checagem otimista das rotas /app/*: sem o cookie de sessão, manda para /entrar.
 * Quem garante a sessão de verdade é a API (o cookie é httpOnly e assinado); se ele for
 * inválido ou expirado, a página recebe 401 da API e também leva para /entrar.
 */
export function proxy(request: NextRequest) {
  if (request.cookies.has(COOKIE_SESSAO)) return NextResponse.next();

  const url = request.nextUrl.clone();
  url.pathname = '/entrar';
  url.search = '';
  url.searchParams.set('redirecionar', request.nextUrl.pathname);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ['/app', '/app/:path*'],
};
