# minha-loja-web

Front-end do **Minha Loja** (nome provisório), em Next.js (App Router) + React + TypeScript + CSS Modules.

## Requisitos

- Node.js 20.9 ou mais novo (testado com Node 24)
- A API (`minha-loja-api`) rodando em `http://localhost:3001`

## Primeiros passos

```bash
npm install
cp .env.example .env.local   # e ajuste se necessário
npm run dev                  # http://localhost:3000
```

## Scripts

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento (porta 3000) |
| `npm run build` / `npm run start` | Build de produção / executa o build |
| `npm run test` | Testes (Vitest + Testing Library) |
| `npm run lint` / `npm run format` | ESLint / Prettier |
| `npm run gerar-tipos-api` | Gera `src/types/api-gerada.ts` a partir do Swagger da API (com a API rodando) |

## Estrutura

```
src/
├── app/            # rotas (App Router); globals.css tem TODAS as cores (variáveis CSS)
├── components/     # componentes, cada um com seu .module.css e teste
├── config/app.ts   # APP_NAME, APP_URL, API_URL (único lugar com o nome do produto)
├── lib/api.ts      # cliente HTTP da API (envia o cookie de sessão; erros como ErroApi)
└── types/          # api-gerada.ts (gerado, não editar) e atalhos em api.ts
```
