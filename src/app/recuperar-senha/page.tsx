import type { Metadata } from 'next';
import { Suspense } from 'react';
import { FluxoRecuperacao } from './FluxoRecuperacao';

export const metadata: Metadata = {
  title: 'Recuperar senha',
};

export default function PaginaRecuperarSenha() {
  return (
    <Suspense>
      <FluxoRecuperacao />
    </Suspense>
  );
}
