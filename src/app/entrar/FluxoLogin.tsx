'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { Botao } from '@/components/Botao/Botao';
import { BotoesSociais } from '@/components/BotoesSociais/BotoesSociais';
import { CampoTexto } from '@/components/CampoTexto/CampoTexto';
import { Destaque, Etapa } from '@/components/Etapa/Etapa';
import { IconeCadeado, IconeEnvelope } from '@/components/Icones/Icones';
import { api, ErroApi } from '@/lib/api';
import { destinoSeguro, validarEmail } from '@/lib/validacao';
import type { Me } from '@/types/api';
import styles from './FluxoLogin.module.css';

/** Login em duas etapas: e-mail → senha (telas 5.2 do PDF). */
export function FluxoLogin() {
  const router = useRouter();
  const parametros = useSearchParams();
  const [passo, setPasso] = useState<'email' | 'senha'>('email');
  const [email, setEmail] = useState(parametros.get('email') ?? '');
  const [senha, setSenha] = useState('');
  const [erroEmail, setErroEmail] = useState<string | null>(null);
  const [erroSenha, setErroSenha] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  const avancar = () => {
    const erro = validarEmail(email);
    setErroEmail(erro);
    if (!erro) {
      setErroSenha(null);
      setPasso('senha');
    }
  };

  const entrar = async () => {
    if (!senha) return setErroSenha('Informe sua senha.');
    setEnviando(true);
    setErroSenha(null);
    try {
      await api<Me>('/auth/login', { metodo: 'POST', corpo: { email: email.trim(), senha } });
      router.replace(destinoSeguro(parametros.get('redirecionar')));
    } catch (erro) {
      if (erro instanceof ErroApi && erro.mensagensDoCampo('email').length > 0) {
        setErroEmail(erro.mensagensDoCampo('email')[0]);
        setPasso('email');
      } else {
        setErroSenha(erro instanceof ErroApi ? erro.message : 'Erro inesperado. Tente novamente.');
      }
      setEnviando(false);
    }
  };

  if (passo === 'email') {
    return (
      <Etapa
        key="email"
        voltar="/"
        icone={<IconeEnvelope />}
        titulo={
          <>
            Insira seu <Destaque>e-mail.</Destaque>
          </>
        }
        progresso={0.5}
        aoEnviar={avancar}
        rodape={
          <>
            <Botao type="submit" larguraTotal>
              Próximo
            </Botao>
            <p className={styles.alternativa}>
              Ainda não tem conta? <Link href="/cadastro">Cadastre-se.</Link>
            </p>
          </>
        }
      >
        <CampoTexto
          rotulo="E-mail"
          type="email"
          autoComplete="username"
          inputMode="email"
          placeholder="Exemplo: joao@gmail.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          erro={erroEmail}
        />
        <BotoesSociais verbo="Entrar" />
      </Etapa>
    );
  }

  const linkRecuperar = `/recuperar-senha?email=${encodeURIComponent(email.trim())}`;

  return (
    <Etapa
      key="senha"
      voltar={() => setPasso('email')}
      icone={<IconeCadeado />}
      titulo={
        <>
          Insira sua <Destaque>senha.</Destaque>
        </>
      }
      subtitulo={email.trim()}
      progresso={0.9}
      aoEnviar={() => void entrar()}
      rodape={
        <Botao type="submit" larguraTotal carregando={enviando}>
          Próximo
        </Botao>
      }
    >
      {/* Campo oculto para gerenciadores de senha associarem o e-mail à senha */}
      <input type="email" name="email" autoComplete="username" value={email} readOnly hidden />
      <CampoTexto
        rotulo="Senha"
        type="password"
        autoComplete="current-password"
        placeholder="Insira sua senha"
        alternarSenha
        value={senha}
        onChange={(e) => setSenha(e.target.value)}
        erro={erroSenha}
      />
      <p className={styles.esqueceu}>
        Esqueceu sua senha? <Link href={linkRecuperar}>Clique aqui.</Link>
      </p>
    </Etapa>
  );
}
