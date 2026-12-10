import { render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { avisarAlteracaoNaLoja } from '@/lib/alteracoes-loja';
import { atualizarPaginaPublica } from './acoes';
import { AtualizadorPaginaPublica } from './AtualizadorPaginaPublica';

vi.mock('./acoes', () => ({ atualizarPaginaPublica: vi.fn().mockResolvedValue(undefined) }));

describe('AtualizadorPaginaPublica', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.mocked(atualizarPaginaPublica).mockClear();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('junta alterações seguidas num único pedido, com o slug antigo', () => {
    render(<AtualizadorPaginaPublica />);

    avisarAlteracaoNaLoja();
    avisarAlteracaoNaLoja({ slugAnterior: 'loja-antiga' });
    avisarAlteracaoNaLoja();
    expect(atualizarPaginaPublica).not.toHaveBeenCalled();

    vi.advanceTimersByTime(300);
    expect(atualizarPaginaPublica).toHaveBeenCalledTimes(1);
    expect(atualizarPaginaPublica).toHaveBeenCalledWith(['loja-antiga']);
  });

  it('envia o aviso pendente ao sair do /app', () => {
    const { unmount } = render(<AtualizadorPaginaPublica />);
    avisarAlteracaoNaLoja();
    unmount();
    expect(atualizarPaginaPublica).toHaveBeenCalledWith([]);

    avisarAlteracaoNaLoja(); // depois de desmontar, não ouve mais
    vi.advanceTimersByTime(300);
    expect(atualizarPaginaPublica).toHaveBeenCalledTimes(1);
  });
});
