import type { Metadata } from 'next';
import { Suspense } from 'react';
import { EditarProduto } from './EditarProduto';

export const metadata: Metadata = { title: 'Editar produto', robots: { index: false } };

export default function PaginaEditarProduto() {
  // O id só é conhecido na requisição: com cacheComponents, useParams precisa de Suspense.
  return (
    <Suspense>
      <EditarProduto />
    </Suspense>
  );
}
