import type { Metadata } from 'next';
import { FluxoCadastro } from './FluxoCadastro';

export const metadata: Metadata = {
  title: 'Criar conta',
};

export default function PaginaCadastro() {
  return <FluxoCadastro />;
}
