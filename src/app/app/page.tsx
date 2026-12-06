import type { Metadata } from 'next';
import { AreaApp } from './AreaApp';

export const metadata: Metadata = {
  title: 'Minha área',
  robots: { index: false },
};

export default function PaginaApp() {
  return <AreaApp />;
}
