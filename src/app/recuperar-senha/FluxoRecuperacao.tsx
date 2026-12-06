'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { Botao } from '@/components/Botao/Botao';
import { CampoCodigo } from '@/components/CampoCodigo/CampoCodigo';
import { CampoTexto } from '@/components/CampoTexto/CampoTexto';
import { Destaque, Etapa } from '@/components/Etapa/Etapa';
import { IconeCadeado, IconeCheck, IconeChave, IconeEnvelope } from '@/components/Icones/Icones';
import { api, ErroApi } from '@/lib/api';
import { validarCodigo, validarConfirmacao, validarEmail, validarSenhaNova } from '@/lib/validacao';
import type { Mensagem, TokenRedefinicao } from '@/types/api';
import styles from './FluxoRecuperacao.module.css';

type Passo = 'email' | 'codigo' | 'senha' | 'concluido';

function mensagem(erro: unknown): string {
  return erro instanceof ErroApi ? erro.message : 'Erro inesperado. Tente novamente.';
}

/** Recuperação de senha: e-mail → código de 6 dígitos → nova senha → sucesso (telas 5.3 do PDF). */
export function FluxoRecuperacao() {
  const router = useRouter();
  const parametros = useSearchParams();
  const [passo, setPasso] = useState<Passo>('email');
  const [email, setEmail] = useState(parametros.get('email') ?? '');
  const [codigo, setCodigo] = useState('');
  const [token, setToken] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmacao, setConfirmacao] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const [erroConfirmacao, setErroConfirmacao] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  const executar = async (acao: () => Promise<void>) => {
    setEnviando(true);
    setErro(null);
    try {
      await acao();
    } catch (e) {
      setErro(mensagem(e));
    } finally {
      setEnviando(false);
    }
  };

  const solicitarCodigo = (proximo: boolean) =>
    executar(async () => {
      const erroEmail = validarEmail(email);
      if (erroEmail) return setErro(erroEmail);
      const r = await api<Mensagem>('/auth/recuperar-senha', {
        metodo: 'POST',
        corpo: { email: email.trim() },
      });
      setAviso(r.message);
      setCodigo('');
      if (proximo) setPasso('codigo');
    });

  const verificarCodigo = () =>
    executar(async () => {
      const erroCodigo = validarCodigo(codigo);
      if (erroCodigo) return setErro(erroCodigo);
      const r = await api<TokenRedefinicao>('/auth/verificar-codigo', {
        metodo: 'POST',
        corpo: { email: email.trim(), codigo },
      });
      setToken(r.token);
      setPasso('senha');
    });

  const redefinir = () =>
    executar(async () => {
      const erroSenha = validarSenhaNova(senha);
      const erroConf = validarConfirmacao(senha, confirmacao);
      setErroConfirmacao(erroConf);
      if (erroSenha) return setErro(erroSenha);
      if (erroConf) return;
      await api<Mensagem>('/auth/redefinir-senha', { metodo: 'POST', corpo: { token, senha } });
      setPasso('concluido');
    });

  if (passo === 'email') {
    return (
      <Etapa
        key="email"
        voltar="/entrar"
        icone={<IconeChave />}
        titulo={<Destaque>Esqueceu sua senha?</Destaque>}
        subtitulo="Vamos te ajudar a redefini-la."
        aoEnviar={() => void solicitarCodigo(true)}
        rodape={
          <Botao type="submit" larguraTotal carregando={enviando}>
            Próximo
          </Botao>
        }
      >
        <CampoTexto
          rotulo="Digite seu e-mail"
          type="email"
          autoComplete="email"
          inputMode="email"
          placeholder="Exemplo: joao@gmail.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          erro={erro}
        />
      </Etapa>
    );
  }

  if (passo === 'codigo') {
    return (
      <Etapa
        key="codigo"
        voltar={() => {
          setErro(null);
          setPasso('email');
        }}
        icone={<IconeEnvelope />}
        titulo={
          <>
            Insira o código que foi enviado no seu <Destaque>e-mail.</Destaque>
          </>
        }
        aoEnviar={() => void verificarCodigo()}
        rodape={
          <>
            <Botao type="submit" larguraTotal carregando={enviando}>
              Próximo
            </Botao>
            <Botao variante="texto" onClick={() => void solicitarCodigo(false)} disabled={enviando}>
              Não recebeu? Enviar outro código
            </Botao>
          </>
        }
      >
        {aviso && (
          <p className={styles.aviso} role="status">
            {aviso} O código vale por 15 minutos.
          </p>
        )}
        <CampoCodigo rotulo="Código de 6 números" valor={codigo} aoMudar={setCodigo} erro={erro} />
      </Etapa>
    );
  }

  if (passo === 'senha') {
    return (
      <Etapa
        key="senha"
        icone={<IconeCadeado />}
        titulo={
          <>
            Insira sua <Destaque>nova senha.</Destaque>
          </>
        }
        aoEnviar={() => void redefinir()}
        rodape={
          <Botao type="submit" larguraTotal carregando={enviando}>
            Redefinir
          </Botao>
        }
      >
        <CampoTexto
          rotulo="Senha"
          type="password"
          autoComplete="new-password"
          placeholder="Insira uma senha"
          alternarSenha
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
          erro={erro}
          ajuda="Mínimo de 8 caracteres."
        />
        <CampoTexto
          rotulo="Confirme sua senha"
          type="password"
          autoComplete="new-password"
          placeholder="Insira a senha novamente"
          alternarSenha
          value={confirmacao}
          onChange={(e) => setConfirmacao(e.target.value)}
          erro={erroConfirmacao}
        />
      </Etapa>
    );
  }

  return (
    <Etapa
      key="concluido"
      icone={<IconeCheck />}
      titulo={<Destaque>Senha redefinida!</Destaque>}
      subtitulo="Agora é só entrar com a nova senha."
      rodape={
        <Botao larguraTotal onClick={() => router.push(`/entrar?email=${encodeURIComponent(email.trim())}`)}>
          Entrar
        </Botao>
      }
    />
  );
}
