@AGENTS.md

# minha-loja-web — instruções para o Claude Code

Visão geral, regras de negócio e convenções: `../CLAUDE.md` (pasta comum). Este arquivo cobre só o front.

## Comandos

- `npm run dev` (porta 3000) · `npm run build` · `npm run lint` · `npm run format`
- `npm run test` (Vitest + Testing Library)
- `npm run gerar-tipos-api` (com a API rodando em :3001) — reescreve `src/types/api-gerada.ts`

## Particularidades

- **Next.js 16** com `cacheComponents` e `partialPrefetching` ligados (padrão do create-next-app).
  Consulte a documentação local em `node_modules/next/dist/docs/` antes de usar APIs do Next:
  muita coisa mudou (ex.: `middleware.ts` agora é `proxy.ts`; cache com `'use cache'` + `cacheLife`).
- **Estilo:** só CSS Modules. Cores, raios, sombras e espaçamentos são variáveis em
  `src/app/globals.css`; não escreva cores literais nos módulos.
- Texto branco sobre verde: use `--cor-verde-escuro` (o `--cor-verde` #22C55E não tem contraste AA
  com texto pequeno).
- O nome do produto vem de `APP_NAME` (`src/config/app.ts`). Nunca escreva "Minha Loja" no JSX.
- Chamadas à API: use `api()` de `src/lib/api.ts` (envia o cookie com `credentials: 'include'`).
- Tipos da API: importe de `@/types/api` (atalhos sobre o arquivo gerado). Não edite `api-gerada.ts`.
- Preço: chega como string (`"18.90"`); formate com `Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })`.
- Testes ficam ao lado do código: `Componente.test.tsx`. Para simular a API use `fetchFalso()`
  (`src/test/fetch-falso.ts`) e faça `vi.mock('next/navigation')`.
- Sessão: a API grava o cookie httpOnly `sessao`. O `src/proxy.ts` só checa se ele existe em `/app/*`
  (checagem otimista); a validação real é a API, e um 401 em `/me` leva para `/entrar`.
- Componentes de formulário: `Etapa` (layout das telas em etapas), `CampoTexto` (label, erro, olho da
  senha), `CampoCodigo` (6 caixas), `Botao` (`primario` azul, `acao` verde, `contorno`, `texto`).
  Validações em `src/lib/validacao.ts`, equivalentes às dos DTOs da API.
- Componentes com `useSearchParams` precisam de `<Suspense>` na página (exigência do `cacheComponents`).
- Erros de API nas páginas da área logada: `useMensagemDeErro()` (`src/lib/sessao.ts`) devolve a mensagem e,
  se a sessão expirou (401), leva para `/entrar`.
- Imagens: `enviarImagem(arquivo, finalidade)` (`src/lib/upload.ts`) funciona com os drivers local e S3.
  Imagens do usuário usam `<img>` (domínio variável), não `next/image`.
- Preço digitado: `precoParaApi()` (`src/lib/dinheiro.ts`); WhatsApp/Instagram: `src/lib/contato.ts`;
  cor da loja e contraste: `src/lib/cor.ts`.
- Área logada: `src/app/app/layout.tsx` (largura de celular + navegação inferior). Páginas são componentes
  de cliente que carregam os dados com `api()`.
- Página pública `src/app/[slug]/`: componente de servidor; só as abas e a lista de produtos
  (`ProdutosDaLoja.tsx`) são de cliente, para filtrar por categoria. Dados por
  `buscarPaginaPublica()` (`src/lib/loja-publica.ts`, `'use cache'` + tag `loja:<slug>`). Ela usa a cor da
  loja só como fundo (`--cor-destaque` + `--cor-texto-sobre-destaque`), nunca como cor de texto.
- Alterações na loja feitas pelo `api()` avisam o `AtualizadorPaginaPublica` (layout do `/app`), que expira
  o cache da página pública. Chamada nova que altere algo público por outro caminho: chame
  `avisarAlteracaoNaLoja()` (`src/lib/alteracoes-loja.ts`).
- Nome do cookie de sessão: `src/lib/sessao-cookie.ts` (usado pelo proxy e pela Server Action).
- **Endereço da API:** no navegador, `API_URL` (`src/config/app.ts`, de `NEXT_PUBLIC_API_URL`; em produção
  `/api`, que o rewrite do `next.config.ts` repassa para a API). No servidor (Server Components,
  `generateMetadata`, `opengraph-image`, Server Actions), `API_URL_SERVIDOR` (`src/config/servidor.ts`,
  URL absoluta); se precisar do usuário logado, repasse o cookie `sessao` da requisição (ver
  `src/app/app/acoes.ts`). Não importe `src/config/servidor.ts` em componentes de cliente.

