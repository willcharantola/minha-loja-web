'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Botao } from '@/components/Botao/Botao';
import { APP_URL } from '@/config/app';
import { api, ErroApi } from '@/lib/api';
import type { Me } from '@/types/api';
import styles from './AreaApp.module.css';

/**
 * Área logada PROVISÓRIA (Fase 2): mostra que a sessão funciona.
 * A home completa (capa, cartão do negócio, produtos) chega na Fase 3.
 */
export function AreaApp() {
  const router = useRouter();
  const [me, setMe] = useState<Me | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [saindo, setSaindo] = useState(false);

  useEffect(() => {
    api<Me>('/me')
      .then(setMe)
      .catch(async (e: unknown) => {
        if (e instanceof ErroApi && e.statusCode === 401) {
          // Cookie inválido ou expirado: apaga e volta para o login.
          await api('/auth/logout', { metodo: 'POST' }).catch(() => undefined);
          router.replace('/entrar?redirecionar=/app');
          return;
        }
        setErro(e instanceof ErroApi ? e.message : 'Erro inesperado.');
      });
  }, [router]);

  const sair = async () => {
    setSaindo(true);
    await api('/auth/logout', { metodo: 'POST' }).catch(() => undefined);
    router.replace('/entrar');
  };

  if (erro) {
    return (
      <main className={styles.area}>
        <p role="alert" className={styles.erro}>
          {erro}
        </p>
      </main>
    );
  }

  if (!me) {
    return (
      <main className={styles.area} aria-busy="true">
        <p>Carregando…</p>
      </main>
    );
  }

  const primeiroNome = me.nome.split(' ')[0];

  return (
    <main className={styles.area}>
      <h1 className={styles.saudacao}>Olá, {primeiroNome}</h1>
      {me.negocio && (
        <section className={styles.cartao} aria-label="Seu negócio">
          <h2 className={styles.negocio}>{me.negocio.nome}</h2>
          <p className={styles.link}>
            {APP_URL.replace(/^https?:\/\//, '')}/{me.negocio.slug}
          </p>
        </section>
      )}
      <p className={styles.aviso}>A área da sua loja está em construção.</p>
      <Botao variante="contorno" onClick={() => void sair()} carregando={saindo}>
        Sair
      </Botao>
    </main>
  );
}
