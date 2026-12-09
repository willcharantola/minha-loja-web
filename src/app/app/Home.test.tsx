import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CATEGORIAS, ME, NEGOCIO, PRODUTOS } from '@/test/dados';
import { fetchFalso } from '@/test/fetch-falso';
import { Home } from './Home';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
  usePathname: () => '/app',
}));

function simularApi(produtos = PRODUTOS) {
  return fetchFalso([
    { metodo: 'GET', caminho: '/me', status: 200, corpo: ME },
    { metodo: 'GET', caminho: '/negocio', status: 200, corpo: NEGOCIO },
    { metodo: 'GET', caminho: '/categorias', status: 200, corpo: CATEGORIAS },
    { metodo: 'GET', caminho: '/produtos', status: 200, corpo: produtos },
  ]);
}

describe('Home (/app)', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('sem produtos: saudação, loja e estado vazio com "Adicionar produtos"', async () => {
    simularApi([]);
    render(<Home />);

    expect(await screen.findByRole('heading', { name: /Olá, João/ })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Thethê Forminhas' })).toBeInTheDocument();
    expect(screen.getByText('localhost:3000/thethe-forminhas')).toBeInTheDocument();
    expect(screen.getByText('Seus produtos cadastrados vão aparecer aqui.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Adicionar produtos' })).toHaveAttribute(
      'href',
      '/app/produtos/novo',
    );
  });

  it('lista produtos com preço em reais e filtra pelas abas de categoria', async () => {
    simularApi();
    const user = userEvent.setup();
    render(<Home />);

    const lista = await screen.findByRole('list');
    expect(within(lista).getAllByRole('link')).toHaveLength(2);
    expect(within(lista).getByText(/18,90/)).toBeInTheDocument();
    expect(within(lista).getByText('Oculto')).toBeInTheDocument();
    expect(screen.queryByText(/unidades/i)).not.toBeInTheDocument(); // sem estoque nesta etapa

    await user.click(screen.getByRole('button', { name: 'Casamentos' }));
    expect(screen.getByRole('button', { name: 'Casamentos' })).toHaveAttribute('aria-pressed', 'true');
    expect(within(lista).getAllByRole('link')).toHaveLength(1);
    expect(within(lista).getByRole('link')).toHaveAttribute('href', '/app/produtos/1');
  });

  it('copia o link da loja', async () => {
    simularApi();
    const user = userEvent.setup();
    const escrever = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue();
    render(<Home />);

    await user.click(await screen.findByRole('button', { name: 'Copiar link' }));
    expect(escrever).toHaveBeenCalledWith('http://localhost:3000/thethe-forminhas');
    expect(await screen.findByText('Link copiado!')).toBeInTheDocument();
  });
});
