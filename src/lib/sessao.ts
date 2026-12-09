'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useCallback } from 'react';
import { api, ErroApi } from '@/lib/api';

export const MENSAGEM_ERRO_INESPERADO = 'Erro inesperado. Tente novamente.';

/**
 * Converte um erro da API em mensagem para a tela. Se a sessão expirou (401), apaga o
 * cookie e leva para /entrar, voltando para a página atual depois do login.
 */
export function useMensagemDeErro(): (erro: unknown) => string {
  const router = useRouter();
  const caminho = usePathname();
  return useCallback(
    (erro: unknown) => {
      if (erro instanceof ErroApi && erro.statusCode === 401) {
        void api('/auth/logout', { metodo: 'POST' })
          .catch(() => undefined)
          .finally(() => router.replace(`/entrar?redirecionar=${encodeURIComponent(caminho)}`));
        return 'Sua sessão expirou. Entre novamente.';
      }
      return erro instanceof ErroApi ? erro.message : MENSAGEM_ERRO_INESPERADO;
    },
    [router, caminho],
  );
}
