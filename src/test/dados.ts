import type { Categoria, Me, Negocio, ProdutoResumo } from '@/types/api';

/** Dados de exemplo para os testes do front. */
export const ME: Me = {
  id_usuario: 1,
  nome: 'João Silva',
  email: 'joao@ex.com',
  telefone: null,
  negocio: null,
};

export const NEGOCIO: Negocio = {
  id_negocio: 1,
  id_tipo_negocio: 2,
  nome: 'Thethê Forminhas',
  slug: 'thethe-forminhas',
  cor_base: '#1E3A8A',
  url_logo: null,
  url_capa: null,
  link_instagram: null,
  link_whatsapp: null,
  entrega: {
    faz_entrega: false,
    valor: null,
    horario_inicio: null,
    horario_fim: null,
    endereco: null,
    observacoes: null,
  },
  formas_pagamento: [],
};

export const CATEGORIAS: Categoria[] = [
  { id_categoria: 10, nome: 'Casamentos', ordem: 0, total_produtos: 1 },
  { id_categoria: 11, nome: 'Aniversários', ordem: 1, total_produtos: 1 },
];

export const PRODUTOS: ProdutoResumo[] = [
  {
    id_produto: 1,
    nome: 'Forminha 1',
    preco: '18.90',
    descricao: null,
    visivel: true,
    id_categoria: 10,
    imagem_principal: null,
  },
  {
    id_produto: 2,
    nome: 'Forminha 2',
    preco: '29.90',
    descricao: null,
    visivel: false,
    id_categoria: 11,
    imagem_principal: null,
  },
];
