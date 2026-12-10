import type { Categoria, LojaPublica, Me, Negocio, ProdutoResumo } from '@/types/api';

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

export const LOJA_PUBLICA: LojaPublica = {
  nome: 'Thethê Forminhas',
  slug: 'thethe-forminhas',
  tipo_negocio: 'Confeitaria',
  cor_base: '#1E3A8A',
  url_logo: null,
  url_capa: null,
  link_instagram: 'https://www.instagram.com/thethe',
  link_whatsapp: 'https://wa.me/5567992345567',
  categorias: [
    { id_categoria: 11, nome: 'Aniversários' },
    { id_categoria: 10, nome: 'Casamentos' },
  ],
  produtos: [
    {
      id_produto: 2,
      nome: 'Forminha 2',
      preco: '29.90',
      descricao: 'Pacote com 50.',
      id_categoria: 11,
      imagens: ['http://localhost:3001/uploads/a.png', 'http://localhost:3001/uploads/b.png'],
    },
    { id_produto: 1, nome: 'Forminha 1', preco: '18.90', descricao: null, id_categoria: 10, imagens: [] },
    { id_produto: 3, nome: 'Vela', preco: '5.00', descricao: null, id_categoria: null, imagens: [] },
  ],
  entrega: {
    faz_entrega: true,
    valor: '5.00',
    horario_inicio: '13:00',
    horario_fim: '21:00',
    endereco: 'Rua das Marias, 123',
    observacoes: null,
  },
  formas_pagamento: [
    { id_forma_pagamento: 1, nome: 'Pix' },
    { id_forma_pagamento: 3, nome: 'Dinheiro' },
  ],
};
