import { afterEach, describe, expect, it, vi } from 'vitest';
import { api, ErroApi } from './api';

function respostaJson(status: number, corpo: unknown): Response {
  return new Response(JSON.stringify(corpo), { status, headers: { 'Content-Type': 'application/json' } });
}

describe('api', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('envia o cookie de sessão e devolve o JSON', async () => {
    const fetchMock = vi.fn().mockResolvedValue(respostaJson(200, [{ id_tipo_negocio: 1, nome: 'Outros' }]));
    vi.stubGlobal('fetch', fetchMock);

    const dados = await api('/tipos-negocio');

    expect(dados).toEqual([{ id_tipo_negocio: 1, nome: 'Outros' }]);
    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:3001/api/tipos-negocio',
      expect.objectContaining({ credentials: 'include', method: 'GET' }),
    );
  });

  it('converte o erro da API em ErroApi com mensagens por campo', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        respostaJson(400, {
          statusCode: 400,
          message: 'Verifique os dados informados.',
          erros: [{ campo: 'email', mensagens: ['Informe um e-mail válido.'] }],
        }),
      ),
    );

    const erro = await api('/auth/login', { metodo: 'POST', corpo: {} }).catch((e: unknown) => e);

    expect(erro).toBeInstanceOf(ErroApi);
    expect((erro as ErroApi).statusCode).toBe(400);
    expect((erro as ErroApi).message).toBe('Verifique os dados informados.');
    expect((erro as ErroApi).mensagensDoCampo('email')).toEqual(['Informe um e-mail válido.']);
  });

  it('informa falta de conexão em português', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));

    await expect(api('/saude')).rejects.toThrow('Não foi possível conectar ao servidor');
  });
});
