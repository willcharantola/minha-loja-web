'use client';

import { useEffect } from 'react';
import { ouvirAlteracoesNaLoja } from '@/lib/alteracoes-loja';
import { atualizarPaginaPublica } from './acoes';

/** Junta alterações seguidas (ex.: produto + 5 fotos) num único pedido ao servidor. */
const ESPERA_MS = 300;

/** Ouve as alterações feitas no /app e expira o cache da página pública. Não desenha nada. */
export function AtualizadorPaginaPublica() {
  useEffect(() => {
    let temporizador: ReturnType<typeof setTimeout> | undefined;
    const slugsAnteriores = new Set<string>();

    const enviar = () => {
      const anteriores = [...slugsAnteriores];
      slugsAnteriores.clear();
      temporizador = undefined;
      // Falhar aqui só atrasa a atualização (o cache expira sozinho em 60 s).
      atualizarPaginaPublica(anteriores).catch(() => undefined);
    };

    const parar = ouvirAlteracoesNaLoja(({ slugAnterior }) => {
      if (slugAnterior) slugsAnteriores.add(slugAnterior);
      clearTimeout(temporizador);
      temporizador = setTimeout(enviar, ESPERA_MS);
    });

    return () => {
      parar();
      if (temporizador) {
        clearTimeout(temporizador);
        enviar(); // saiu do /app antes do prazo: não perde o aviso
      }
    };
  }, []);

  return null;
}
