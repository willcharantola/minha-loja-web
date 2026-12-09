import type { Metadata } from 'next';
import { Suspense } from 'react';
import { FormularioProduto } from '../FormularioProduto';

export const metadata: Metadata = { title: 'Novo produto', robots: { index: false } };

export default function PaginaNovoProduto() {
  return (
    <Suspense>
      <FormularioProduto />
    </Suspense>
  );
}
