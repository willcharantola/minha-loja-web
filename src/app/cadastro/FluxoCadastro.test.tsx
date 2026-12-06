import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchFalso } from '@/test/fetch-falso';
import { FluxoCadastro } from './FluxoCadastro';

const push = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ push, replace: vi.fn() }) }));

const TIPOS = [
  { id_tipo_negocio: 2, nome: 'Confeitaria' },
  { id_tipo_negocio: 8, nome: 'Outros' },
];
const ME = { id_usuario: 1, nome: 'João', email: 'joao@ex.com', telefone: null, negocio: null };

async function preencherAteDados(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText('E-mail'), 'joao@ex.com');
  await user.click(screen.getByRole('button', { name: 'Próximo' }));
  await user.type(screen.getByLabelText('Senha'), 'senhaForte123');
  await user.type(screen.getByLabelText('Confirme sua senha'), 'senhaForte123');
  await user.click(screen.getByRole('button', { name: 'Próximo' }));
}

async function preencherDados(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText('Nome'), 'João Silva');
  await user.type(screen.getByLabelText('Empresa'), 'Thethê Forminhas');
  await screen.findByRole('option', { name: 'Confeitaria' });
  await user.selectOptions(screen.getByLabelText('Tipo de negócio'), '2');
  await user.click(screen.getByRole('checkbox'));
}

describe('FluxoCadastro', () => {
  beforeEach(() => push.mockReset());
  afterEach(() => vi.unstubAllGlobals());

  it('percorre as etapas e envia o cadastro completo', async () => {
    const api = fetchFalso([
      { metodo: 'GET', caminho: '/tipos-negocio', status: 200, corpo: TIPOS },
      { metodo: 'POST', caminho: '/auth/cadastro', status: 201, corpo: ME },
    ]);
    const user = userEvent.setup();
    render(<FluxoCadastro />);

    expect(screen.getByRole('heading', { name: 'Insira seu e-mail.' })).toBeInTheDocument();
    await preencherAteDados(user);
    expect(screen.getByRole('heading', { name: 'Insira seus dados.' })).toBeInTheDocument();
    await preencherDados(user);
    await user.click(screen.getByRole('button', { name: 'Concluir' }));

    expect(await screen.findByRole('heading', { name: 'Cadastro concluído!' })).toBeInTheDocument();
    expect(api.chamadas.find((c) => c.caminho === '/auth/cadastro')?.corpo).toEqual({
      email: 'joao@ex.com',
      senha: 'senhaForte123',
      nome: 'João Silva',
      nome_empresa: 'Thethê Forminhas',
      id_tipo_negocio: 2,
      aceite_termos: true,
    });

    await user.click(screen.getByRole('button', { name: 'Ok!' }));
    expect(push).toHaveBeenCalledWith('/app');
  });

  it('valida cada etapa antes de avançar', async () => {
    fetchFalso([{ metodo: 'GET', caminho: '/tipos-negocio', status: 200, corpo: TIPOS }]);
    const user = userEvent.setup();
    render(<FluxoCadastro />);

    await user.type(screen.getByLabelText('E-mail'), 'invalido');
    await user.click(screen.getByRole('button', { name: 'Próximo' }));
    expect(screen.getByText('Informe um e-mail válido.')).toBeInTheDocument();

    await user.clear(screen.getByLabelText('E-mail'));
    await user.type(screen.getByLabelText('E-mail'), 'joao@ex.com');
    await user.click(screen.getByRole('button', { name: 'Próximo' }));

    await user.type(screen.getByLabelText('Senha'), 'curta');
    await user.type(screen.getByLabelText('Confirme sua senha'), 'diferente');
    await user.click(screen.getByRole('button', { name: 'Próximo' }));
    expect(screen.getByText('A senha deve ter pelo menos 8 caracteres.')).toBeInTheDocument();
    expect(screen.getByText('As senhas não são iguais.')).toBeInTheDocument();
  });

  it('exige o aceite dos termos', async () => {
    const api = fetchFalso([{ metodo: 'GET', caminho: '/tipos-negocio', status: 200, corpo: TIPOS }]);
    const user = userEvent.setup();
    render(<FluxoCadastro />);
    await preencherAteDados(user);
    await user.type(screen.getByLabelText('Nome'), 'João Silva');
    await user.type(screen.getByLabelText('Empresa'), 'Loja');
    await user.click(screen.getByRole('button', { name: 'Concluir' }));

    expect(
      screen.getByText('Você precisa aceitar os Termos de Uso e a Política de Privacidade.'),
    ).toBeInTheDocument();
    expect(api.chamadas.some((c) => c.caminho === '/auth/cadastro')).toBe(false);
  });

  it('volta para a etapa do e-mail quando ele já está cadastrado', async () => {
    const mensagem = 'Este e-mail já está cadastrado. Tente entrar na sua conta.';
    fetchFalso([
      { metodo: 'GET', caminho: '/tipos-negocio', status: 200, corpo: TIPOS },
      {
        metodo: 'POST',
        caminho: '/auth/cadastro',
        status: 409,
        corpo: { statusCode: 409, message: mensagem, erros: [{ campo: 'email', mensagens: [mensagem] }] },
      },
    ]);
    const user = userEvent.setup();
    render(<FluxoCadastro />);
    await preencherAteDados(user);
    await preencherDados(user);
    await user.click(screen.getByRole('button', { name: 'Concluir' }));

    expect(await screen.findByRole('heading', { name: 'Insira seu e-mail.' })).toBeInTheDocument();
    expect(screen.getByText(mensagem)).toBeInTheDocument();
    expect(screen.getByLabelText('E-mail')).toHaveValue('joao@ex.com');
  });

  it('mostra os botões sociais desabilitados ("Em breve")', () => {
    fetchFalso([{ metodo: 'GET', caminho: '/tipos-negocio', status: 200, corpo: TIPOS }]);
    render(<FluxoCadastro />);
    expect(screen.getByRole('button', { name: /Continuar com.*Google/ })).toBeDisabled();
    expect(screen.getByRole('button', { name: /Continuar com.*Apple/ })).toBeDisabled();
    expect(screen.getByText('Em breve')).toBeInTheDocument();
  });
});
