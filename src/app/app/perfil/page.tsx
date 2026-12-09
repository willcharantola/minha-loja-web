import type { Metadata } from 'next';
import { Perfil } from './Perfil';

export const metadata: Metadata = { title: 'Perfil', robots: { index: false } };

export default function PaginaPerfil() {
  return <Perfil />;
}
