import type { Metadata } from 'next';
import { Home } from './Home';

export const metadata: Metadata = {
  title: 'Meus produtos',
  robots: { index: false },
};

export default function PaginaApp() {
  return <Home />;
}
