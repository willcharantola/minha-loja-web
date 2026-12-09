'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { IconeEngrenagem, IconeSacola, IconeUsuario } from '@/components/Icones/Icones';
import styles from './NavegacaoInferior.module.css';

const ITENS = [
  {
    href: '/app/perfil',
    rotulo: 'Perfil',
    Icone: IconeUsuario,
    ativo: (p: string) => p.startsWith('/app/perfil'),
  },
  {
    href: '/app',
    rotulo: 'Produtos',
    Icone: IconeSacola,
    ativo: (p: string) => p === '/app' || p.startsWith('/app/produtos'),
  },
  {
    href: '/app/ajustes',
    rotulo: 'Ajustes',
    Icone: IconeEngrenagem,
    ativo: (p: string) => p.startsWith('/app/ajustes'),
  },
];

/** Barra fixa no rodapé da área logada: perfil, produtos e ajustes (como nas telas). */
export function NavegacaoInferior() {
  const caminho = usePathname();
  return (
    <nav className={styles.navegacao} aria-label="Navegação principal">
      <ul className={styles.lista}>
        {ITENS.map(({ href, rotulo, Icone, ativo }) => {
          const atual = ativo(caminho);
          return (
            <li key={href}>
              <Link
                href={href}
                className={`${styles.item} ${atual ? styles.itemAtual : ''}`}
                aria-current={atual ? 'page' : undefined}
              >
                <Icone tamanho={28} />
                <span className={styles.rotulo}>{rotulo}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
