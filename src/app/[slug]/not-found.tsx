import Link from 'next/link';
import { AvisoPagina } from '@/components/AvisoPagina/AvisoPagina';
import { IconeLink } from '@/components/Icones/Icones';
import { APP_NAME } from '@/config/app';

export default function LojaNaoEncontrada() {
  return (
    <AvisoPagina icone={<IconeLink tamanho={32} />} titulo="Loja não encontrada">
      <p>Confira se o link está certo. A loja pode ter mudado de endereço.</p>
      <p>
        Quer ter a sua? <Link href="/">Conheça o {APP_NAME}</Link>.
      </p>
    </AvisoPagina>
  );
}
