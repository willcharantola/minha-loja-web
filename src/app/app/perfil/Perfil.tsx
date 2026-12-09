'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Botao } from '@/components/Botao/Botao';
import { Aviso, Cartao } from '@/components/Cartao/Cartao';
import { IconeUsuario } from '@/components/Icones/Icones';
import { api } from '@/lib/api';
import { useMensagemDeErro } from '@/lib/sessao';
import type { Me } from '@/types/api';
import styles from './Perfil.module.css';

/**
 * Perfil PROVISÓRIO (Fase 3): mostra os dados e permite sair.
 * Editar dados, trocar senha e excluir a conta chegam na Fase 5.
 */
export function Perfil() {
  const router = useRouter();
  const mensagemDeErro = useMensagemDeErro();
  const [me, setMe] = useState<Me | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [saindo, setSaindo] = useState(false);

  useEffect(() => {
    api<Me>('/me')
      .then(setMe)
      .catch((e: unknown) => setErro(mensagemDeErro(e)));
  }, [mensagemDeErro]);

  const sair = async () => {
    setSaindo(true);
    await api('/auth/logout', { metodo: 'POST' }).catch(() => undefined);
    router.replace('/entrar');
  };

  return (
    <main className={styles.pagina}>
      <h1 className={styles.titulo}>Perfil</h1>
      {erro && <Aviso tipo="erro">{erro}</Aviso>}
      {!me && !erro && <p aria-busy="true">Carregando…</p>}
      {me && (
        <Cartao titulo={me.nome} subtitulo={me.email} icone={<IconeUsuario tamanho={28} />}>
          <p className={styles.ajuda}>Em breve: editar seus dados, trocar a senha e excluir a conta.</p>
        </Cartao>
      )}
      <Botao variante="contorno" larguraTotal onClick={() => void sair()} carregando={saindo}>
        Sair da conta
      </Botao>
    </main>
  );
}
