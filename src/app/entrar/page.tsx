import type { Metadata } from 'next';
import { Suspense } from 'react';
import { FluxoLogin } from './FluxoLogin';

export const metadata: Metadata = {
  title: 'Entrar',
};

export default function PaginaEntrar() {
  // useSearchParams (e-mail e destino vindos da URL) precisa de um limite de Suspense.
  return (
    <Suspense>
      <FluxoLogin />
    </Suspense>
  );
}
