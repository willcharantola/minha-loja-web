import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchFalso } from '@/test/fetch-falso';
import { FluxoRecuperacao } from './FluxoRecuperacao';

const push = vi.fn();
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push, replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams({ email: 'ana@ex.com' }),
}));

const MENSAGEM = 'Se o e-mail estiver cadastrado, você receberá um código para redefinir a senha.';

describe('FluxoRecuperacao', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('e-mail → código (colado) → nova senha → sucesso', async () => {
    const api = fetchFalso([
      { metodo: 'POST', caminho: '/auth/recuperar-senha', status: 200, corpo: { message: MENSAGEM } },
      { metodo: 'POST', caminho: '/auth/verificar-codigo', status: 200, corpo: { token: 'tok' } },
      { metodo: 'POST', caminho: '/auth/redefinir-senha', status: 200, corpo: { message: 'ok' } },
    ]);
    const user = userEvent.setup();
    render(<FluxoRecuperacao />);

    expect(screen.getByLabelText('Digite seu e-mail')).toHaveValue('ana@ex.com');
    await user.click(screen.getByRole('button', { name: 'Próximo' }));

    expect(await screen.findByText(/Se o e-mail estiver cadastrado/)).toBeInTheDocument();
    await user.click(screen.getByLabelText('Dígito 1 de 6'));
    await user.paste('123456');
    expect(screen.getByLabelText('Dígito 6 de 6')).toHaveValue('6');
    await user.click(screen.getByRole('button', { name: 'Próximo' }));

    await user.type(await screen.findByLabelText('Senha'), 'novaSenha123');
    await user.type(screen.getByLabelText('Confirme sua senha'), 'novaSenha123');
    await user.click(screen.getByRole('button', { name: 'Redefinir' }));

    expect(await screen.findByRole('heading', { name: 'Senha redefinida!' })).toBeInTheDocument();
    expect(api.chamadas.map((c) => c.corpo)).toEqual([
      { email: 'ana@ex.com' },
      { email: 'ana@ex.com', codigo: '123456' },
      { token: 'tok', senha: 'novaSenha123' },
    ]);
  });

  it('mostra o erro da API quando o código está errado', async () => {
    fetchFalso([
      { metodo: 'POST', caminho: '/auth/recuperar-senha', status: 200, corpo: { message: MENSAGEM } },
      {
        metodo: 'POST',
        caminho: '/auth/verificar-codigo',
        status: 400,
        corpo: { statusCode: 400, message: 'Código incorreto. Restam 4 tentativas.' },
      },
    ]);
    const user = userEvent.setup();
    render(<FluxoRecuperacao />);
    await user.click(screen.getByRole('button', { name: 'Próximo' }));
    await user.click(await screen.findByLabelText('Dígito 1 de 6'));
    await user.keyboard('000000');
    await user.click(screen.getByRole('button', { name: 'Próximo' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Código incorreto. Restam 4 tentativas.');
  });
});
