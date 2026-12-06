import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchFalso } from '@/test/fetch-falso';
import { FluxoLogin } from './FluxoLogin';

const replace = vi.fn();
let parametros = new URLSearchParams();
vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace, push: vi.fn() }),
  useSearchParams: () => parametros,
}));

const ME = { id_usuario: 1, nome: 'João', email: 'joao@ex.com', telefone: null, negocio: null };

async function entrarCom(user: ReturnType<typeof userEvent.setup>, senha: string) {
  await user.type(screen.getByLabelText('E-mail'), 'joao@ex.com');
  await user.click(screen.getByRole('button', { name: 'Próximo' }));
  await user.type(screen.getByLabelText('Senha'), senha);
  await user.click(screen.getByRole('button', { name: 'Próximo' }));
}

describe('FluxoLogin', () => {
  beforeEach(() => {
    replace.mockReset();
    parametros = new URLSearchParams();
  });
  afterEach(() => vi.unstubAllGlobals());

  it('entra em duas etapas e vai para /app', async () => {
    const api = fetchFalso([{ metodo: 'POST', caminho: '/auth/login', status: 200, corpo: ME }]);
    const user = userEvent.setup();
    render(<FluxoLogin />);

    await entrarCom(user, 'senhaForte123');

    expect(api.chamadas[0]).toEqual({
      metodo: 'POST',
      caminho: '/auth/login',
      corpo: { email: 'joao@ex.com', senha: 'senhaForte123' },
    });
    expect(replace).toHaveBeenCalledWith('/app');
  });

  it('volta para a página pedida antes do login, mas só dentro de /app', async () => {
    fetchFalso([{ metodo: 'POST', caminho: '/auth/login', status: 200, corpo: ME }]);
    parametros = new URLSearchParams({ redirecionar: '/app/ajustes' });
    const user = userEvent.setup();
    const { unmount } = render(<FluxoLogin />);
    await entrarCom(user, 'senhaForte123');
    expect(replace).toHaveBeenLastCalledWith('/app/ajustes');
    unmount();

    parametros = new URLSearchParams({ redirecionar: 'https://site-malicioso.com' });
    render(<FluxoLogin />);
    await entrarCom(user, 'senhaForte123');
    expect(replace).toHaveBeenLastCalledWith('/app');
  });

  it('mostra o erro da API quando a senha está errada', async () => {
    fetchFalso([
      {
        metodo: 'POST',
        caminho: '/auth/login',
        status: 401,
        corpo: { statusCode: 401, message: 'E-mail ou senha incorretos.' },
      },
    ]);
    const user = userEvent.setup();
    render(<FluxoLogin />);
    await entrarCom(user, 'senhaErrada1');

    expect(await screen.findByText('E-mail ou senha incorretos.')).toBeInTheDocument();
    expect(screen.getByLabelText('Senha')).toHaveAttribute('aria-invalid', 'true');
    expect(replace).not.toHaveBeenCalled();
  });

  it('valida o e-mail antes de pedir a senha', async () => {
    const user = userEvent.setup();
    render(<FluxoLogin />);
    await user.type(screen.getByLabelText('E-mail'), 'sem-arroba');
    await user.click(screen.getByRole('button', { name: 'Próximo' }));
    expect(screen.getByText('Informe um e-mail válido.')).toBeInTheDocument();
    expect(screen.queryByLabelText('Senha')).not.toBeInTheDocument();
  });

  it('mostra e oculta a senha e leva o e-mail para "Esqueceu sua senha?"', async () => {
    const user = userEvent.setup();
    render(<FluxoLogin />);
    await user.type(screen.getByLabelText('E-mail'), 'joao@ex.com');
    await user.click(screen.getByRole('button', { name: 'Próximo' }));

    const senha = screen.getByLabelText('Senha');
    expect(senha).toHaveAttribute('type', 'password');
    await user.click(screen.getByRole('button', { name: 'Mostrar senha' }));
    expect(senha).toHaveAttribute('type', 'text');

    expect(screen.getByRole('link', { name: 'Clique aqui.' })).toHaveAttribute(
      'href',
      '/recuperar-senha?email=joao%40ex.com',
    );
  });
});
