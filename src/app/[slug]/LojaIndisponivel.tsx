import { AvisoPagina } from '@/components/AvisoPagina/AvisoPagina';
import { IconeSacola } from '@/components/Icones/Icones';

/** Assinatura inadimplente ou cancelada: página neutra, sem nenhum dado da loja. */
export function LojaIndisponivel() {
  return (
    <AvisoPagina icone={<IconeSacola tamanho={32} />} titulo="Esta loja está temporariamente indisponível">
      <p>Tente novamente mais tarde.</p>
    </AvisoPagina>
  );
}
