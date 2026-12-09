'use client';

import { useParams } from 'next/navigation';
import { FormularioProduto } from '../FormularioProduto';

export function EditarProduto() {
  const { id } = useParams<{ id: string }>();
  const idProduto = /^\d+$/.test(id) ? Number(id) : 0; // 0 não existe: a API responde 404
  return <FormularioProduto key={idProduto} idProduto={idProduto} />;
}
