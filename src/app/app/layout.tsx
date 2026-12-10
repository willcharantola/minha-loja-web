import type { ReactNode } from 'react';
import { Suspense } from 'react';
import { NavegacaoInferior } from '@/components/NavegacaoInferior/NavegacaoInferior';
import { AtualizadorPaginaPublica } from './AtualizadorPaginaPublica';
import styles from './layout.module.css';

/** Área logada: conteúdo com largura de celular e navegação inferior fixa. */
export default function LayoutApp({ children }: { children: ReactNode }) {
  return (
    <div className={styles.app}>
      {children}
      <AtualizadorPaginaPublica />
      {/* usePathname em rotas dinâmicas (/app/produtos/[id]) precisa de Suspense com cacheComponents */}
      <Suspense>
        <NavegacaoInferior />
      </Suspense>
    </div>
  );
}
