import type { Metadata } from 'next';
import { Ajustes } from './Ajustes';

export const metadata: Metadata = { title: 'Ajustes da loja', robots: { index: false } };

export default function PaginaAjustes() {
  return <Ajustes />;
}
