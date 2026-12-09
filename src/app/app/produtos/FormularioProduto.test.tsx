import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CATEGORIAS } from '@/test/dados';
import { fetchFalso } from '@/test/fetch-falso';
import { FormularioProduto } from './FormularioProduto';

const push = vi.fn();
const replace = vi.fn();
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push, replace }),
  usePathname: () => '/app/produtos/novo',
  useSearchParams: () => new URLSearchParams(),
}));

const PRODUTO_CRIADO = {
  id_produto: 7,
  nome: 'Forminha',
  preco: '18.90',
  descricao: null,
  visivel: true,
  id_categoria: 10,
  imagem_principal: null,
  imagens: [],
};

const png = (nome: string) =>
  new File([new Uint8Array([0x89, 0x50, 0x4e, 0x47])], nome, { type: 'image/png' });

describe('FormularioProduto (novo)', () => {
  beforeEach(() => {
    push.mockReset();
    replace.mockReset();
    let n = 0;
    vi.stubGlobal(
      'URL',
      Object.assign(URL, { createObjectURL: () => `blob:previa-${++n}`, revokeObjectURL: vi.fn() }),
    );
  });
  afterEach(() => vi.unstubAllGlobals());

  it('valida nome e preço antes de enviar', async () => {
    const api = fetchFalso([{ metodo: 'GET', caminho: '/categorias', status: 200, corpo: CATEGORIAS }]);
    const user = userEvent.setup();
    render(<FormularioProduto />);

    await user.type(await screen.findByLabelText('Preço (R$)'), 'abc');
    await user.click(screen.getByRole('button', { name: 'Cadastrar produto' }));

    expect(screen.getByText('Informe o nome do produto.')).toBeInTheDocument();
    expect(screen.getByText('Informe um preço válido, ex.: 18,90.')).toBeInTheDocument();
    expect(api.chamadas.some((c) => c.metodo === 'POST')).toBe(false);
  });

  it('cria o produto (preço em formato brasileiro) e envia as fotos na ordem escolhida', async () => {
    const api = fetchFalso([
      { metodo: 'GET', caminho: '/categorias', status: 200, corpo: CATEGORIAS },
      { metodo: 'POST', caminho: '/produtos', status: 201, corpo: PRODUTO_CRIADO },
      {
        metodo: 'POST',
        caminho: '/uploads/url',
        status: 200,
        corpo: {
          driver: 'local',
          chave: 'negocios/1/produtos/x.png',
          urlUpload: 'http://localhost:3001/api/uploads/local/negocios/1/produtos/x.png',
          metodo: 'PUT',
          headers: { 'Content-Type': 'image/png' },
          incluirCredenciais: true,
          urlPublica: 'http://localhost:3001/uploads/negocios/1/produtos/x.png',
        },
      },
      { metodo: 'PUT', caminho: '/uploads/local/*', status: 204 },
      { metodo: 'POST', caminho: '/produtos/7/imagens', status: 201, corpo: PRODUTO_CRIADO },
    ]);
    const user = userEvent.setup();
    render(<FormularioProduto />);

    await user.type(await screen.findByLabelText('Nome'), 'Forminha');
    await user.type(screen.getByLabelText('Preço (R$)'), '18,9');
    await user.type(screen.getByLabelText(/Descrição/), 'Linda forminha');
    await user.selectOptions(screen.getByLabelText(/Categoria/), '10');

    await user.upload(screen.getByLabelText('Escolher fotos'), [png('a.png'), png('b.png')]);
    expect(screen.getByAltText('Foto 1 (principal)')).toBeInTheDocument();
    // Torna a segunda a principal: ela passa para o começo.
    await user.click(screen.getByRole('button', { name: 'Tornar a foto 2 principal' }));
    expect(screen.getByAltText('Foto 1 (principal)')).toHaveAttribute('src', 'blob:previa-2');

    await user.click(screen.getByRole('button', { name: 'Cadastrar produto' }));
    await vi.waitFor(() => expect(push).toHaveBeenCalledWith('/app'));

    expect(api.chamadas.find((c) => c.metodo === 'POST' && c.caminho === '/produtos')?.corpo).toEqual({
      nome: 'Forminha',
      preco: '18.90',
      descricao: 'Linda forminha',
      id_categoria: 10,
      visivel: true,
    });
    const enviados = api.chamadas.filter((c) => c.metodo === 'PUT').map((c) => (c.corpo as File).name);
    expect(enviados).toEqual(['b.png', 'a.png']);
    expect(api.chamadas.filter((c) => c.caminho === '/produtos/7/imagens')).toHaveLength(2);
  });

  it('recusa arquivo que não é imagem', async () => {
    fetchFalso([{ metodo: 'GET', caminho: '/categorias', status: 200, corpo: CATEGORIAS }]);
    const user = userEvent.setup({ applyAccept: false });
    render(<FormularioProduto />);

    const pdf = new File(['%PDF'], 'doc.pdf', { type: 'application/pdf' });
    await user.upload(await screen.findByLabelText('Escolher fotos'), pdf);
    expect(screen.getByRole('alert')).toHaveTextContent('Envie uma imagem JPG, PNG ou WEBP.');
  });

  it('mostra o erro de limite do plano devolvido pela API', async () => {
    fetchFalso([
      { metodo: 'GET', caminho: '/categorias', status: 200, corpo: CATEGORIAS },
      {
        metodo: 'POST',
        caminho: '/produtos',
        status: 403,
        corpo: { statusCode: 403, message: 'Seu plano Básico permite até 30 produtos.' },
      },
    ]);
    const user = userEvent.setup();
    render(<FormularioProduto />);
    await user.type(await screen.findByLabelText('Nome'), 'Mais um');
    await user.type(screen.getByLabelText('Preço (R$)'), '10');
    await user.click(screen.getByRole('button', { name: 'Cadastrar produto' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Seu plano Básico permite até 30 produtos.');
    expect(push).not.toHaveBeenCalled();
  });
});
