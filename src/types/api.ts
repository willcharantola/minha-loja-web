/**
 * Atalhos para os tipos gerados a partir do Swagger da API.
 * Para atualizar, com a API rodando: `npm run gerar-tipos-api` (reescreve api-gerada.ts).
 */
import type { components } from './api-gerada';

type Schemas = components['schemas'];

export type TipoNegocio = Schemas['TipoNegocioDto'];
export type FormaPagamento = Schemas['FormaPagamentoDto'];
export type Saude = Schemas['SaudeDto'];
export type Me = Schemas['MeDto'];
export type DadosCadastro = Schemas['CadastroDto'];
export type TokenRedefinicao = Schemas['TokenRedefinicaoDto'];
export type Mensagem = Schemas['MensagemDto'];
