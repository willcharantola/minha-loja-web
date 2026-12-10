'use client';

import { AvisoPagina } from '@/components/AvisoPagina/AvisoPagina';
import { Botao } from '@/components/Botao/Botao';
import { IconeSacola } from '@/components/Icones/Icones';

/** Falha ao carregar a loja (ex.: API fora do ar). */
export default function ErroLoja({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <AvisoPagina icone={<IconeSacola tamanho={32} />} titulo="Não foi possível abrir a loja">
      <p>Verifique sua internet e tente de novo em instantes.</p>
      <Botao variante="acao" onClick={() => retry()}>
        Tentar de novo
      </Botao>
    </AvisoPagina>
  );
}
