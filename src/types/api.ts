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
export type Negocio = Schemas['NegocioDto'];
export type AtualizarNegocio = Schemas['AtualizarNegocioDto'];
export type Entrega = Schemas['EntregaDto'];
export type SalvarEntrega = Schemas['SalvarEntregaDto'];
export type SlugDisponivel = Schemas['SlugDisponivelDto'];
export type Categoria = Schemas['CategoriaDto'];
export type ProdutoResumo = Schemas['ProdutoResumoDto'];
export type Produto = Schemas['ProdutoDto'];
export type ImagemProduto = Schemas['ImagemProdutoDto'];
export type CriarProduto = Schemas['CriarProdutoDto'];
export type AtualizarProduto = Schemas['AtualizarProdutoDto'];
export type InstrucoesUpload = Schemas['InstrucoesUploadDto'];
export type FinalidadeArquivo = Schemas['PedirUploadDto']['finalidade'];
export type PaginaPublica = Schemas['PaginaPublicaDto'];
export type LojaPublica = Schemas['LojaPublicaDto'];
export type ProdutoPublico = Schemas['ProdutoPublicoDto'];
export type CategoriaPublica = Schemas['CategoriaPublicaDto'];
