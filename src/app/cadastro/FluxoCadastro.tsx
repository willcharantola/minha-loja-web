'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Botao } from '@/components/Botao/Botao';
import { BotoesSociais } from '@/components/BotoesSociais/BotoesSociais';
import { CampoTexto } from '@/components/CampoTexto/CampoTexto';
import { Destaque, Etapa } from '@/components/Etapa/Etapa';
import { IconeCadeado, IconeCheck, IconeDocumento, IconeEnvelope } from '@/components/Icones/Icones';
import { api, ErroApi } from '@/lib/api';
import { validarConfirmacao, validarEmail, validarSenhaNova, validarTexto } from '@/lib/validacao';
import type { DadosCadastro, Me, TipoNegocio } from '@/types/api';
import styles from './FluxoCadastro.module.css';

type Passo = 'email' | 'senha' | 'dados' | 'concluido';
type Erros = Partial<Record<keyof DadosCadastro | 'confirmacao' | 'geral', string>>;

/** Em qual etapa cada campo da API aparece (para mostrar o erro no lugar certo). */
const PASSO_DO_CAMPO: Record<string, Passo> = {
  email: 'email',
  senha: 'senha',
  nome: 'dados',
  nome_empresa: 'dados',
  id_tipo_negocio: 'dados',
  aceite_termos: 'dados',
};

/** Cadastro em etapas: e-mail → senha → dados → concluído (telas 5.1 do PDF). */
export function FluxoCadastro() {
  const router = useRouter();
  const [passo, setPasso] = useState<Passo>('email');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmacao, setConfirmacao] = useState('');
  const [nome, setNome] = useState('');
  const [nomeEmpresa, setNomeEmpresa] = useState('');
  const [idTipo, setIdTipo] = useState('');
  const [aceite, setAceite] = useState(false);
  const [tipos, setTipos] = useState<TipoNegocio[]>([]);
  const [erros, setErros] = useState<Erros>({});
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    api<TipoNegocio[]>('/tipos-negocio')
      .then(setTipos)
      .catch(() =>
        setErros((e) => ({ ...e, id_tipo_negocio: 'Não foi possível carregar os tipos de negócio.' })),
      );
  }, []);

  const irPara = (proximo: Passo) => {
    setErros({});
    setPasso(proximo);
  };

  const avancarEmail = () => {
    const erro = validarEmail(email);
    if (erro) return setErros({ email: erro });
    irPara('senha');
  };

  const avancarSenha = () => {
    const novos: Erros = {
      senha: validarSenhaNova(senha) ?? undefined,
      confirmacao: validarConfirmacao(senha, confirmacao) ?? undefined,
    };
    if (novos.senha || novos.confirmacao) return setErros(novos);
    irPara('dados');
  };

  const concluir = async () => {
    const novos: Erros = {
      nome: validarTexto(nome, 'seu nome') ?? undefined,
      nome_empresa: validarTexto(nomeEmpresa, 'o nome da sua empresa') ?? undefined,
      id_tipo_negocio: idTipo ? undefined : 'Escolha o tipo de negócio.',
      aceite_termos: aceite
        ? undefined
        : 'Você precisa aceitar os Termos de Uso e a Política de Privacidade.',
    };
    if (Object.values(novos).some(Boolean)) return setErros(novos);

    setEnviando(true);
    setErros({});
    try {
      const corpo: DadosCadastro = {
        email: email.trim(),
        senha,
        nome: nome.trim(),
        nome_empresa: nomeEmpresa.trim(),
        id_tipo_negocio: Number(idTipo),
        aceite_termos: true,
      };
      await api<Me>('/auth/cadastro', { metodo: 'POST', corpo });
      irPara('concluido');
    } catch (erro) {
      tratarErro(erro);
    } finally {
      setEnviando(false);
    }
  };

  const tratarErro = (erro: unknown) => {
    if (!(erro instanceof ErroApi)) return setErros({ geral: 'Erro inesperado. Tente novamente.' });
    if (erro.erros.length === 0) return setErros({ geral: erro.message });

    const novos: Erros = {};
    for (const { campo, mensagens } of erro.erros) novos[campo as keyof Erros] = mensagens[0];
    // Volta para a primeira etapa que tem erro.
    const ordem: Passo[] = ['email', 'senha', 'dados'];
    const primeiro = ordem.find((p) => erro.erros.some((e) => PASSO_DO_CAMPO[e.campo] === p)) ?? 'dados';
    setPasso(primeiro);
    setErros(novos);
  };

  const erroGeral = erros.geral && (
    <p className={styles.erroGeral} role="alert">
      {erros.geral}
    </p>
  );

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
        progresso={0.3}
        aoEnviar={avancarEmail}
        rodape={
          <>
            <Botao type="submit" larguraTotal>
              Próximo
            </Botao>
            <p className={styles.alternativa}>
              Já possui uma conta? <Link href="/entrar">Entrar.</Link>
            </p>
          </>
        }
      >
        <CampoTexto
          rotulo="E-mail"
          type="email"
          autoComplete="email"
          inputMode="email"
          placeholder="Exemplo: joao@gmail.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          erro={erros.email}
        />
        <BotoesSociais verbo="Continuar" />
      </Etapa>
    );
  }

  if (passo === 'senha') {
    return (
      <Etapa
        key="senha"
        voltar={() => irPara('email')}
        icone={<IconeCadeado />}
        titulo={
          <>
            Insira sua <Destaque>senha.</Destaque>
          </>
        }
        progresso={0.6}
        aoEnviar={avancarSenha}
        rodape={
          <Botao type="submit" larguraTotal>
            Próximo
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
          erro={erros.senha}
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
          erro={erros.confirmacao}
        />
      </Etapa>
    );
  }

  if (passo === 'dados') {
    return (
      <Etapa
        key="dados"
        voltar={() => irPara('senha')}
        icone={<IconeDocumento />}
        titulo={
          <>
            Insira seus <Destaque>dados.</Destaque>
          </>
        }
        progresso={0.9}
        aoEnviar={() => void concluir()}
        rodape={
          <Botao type="submit" larguraTotal carregando={enviando}>
            Concluir
          </Botao>
        }
      >
        {erroGeral}
        <CampoTexto
          rotulo="Nome"
          autoComplete="name"
          placeholder="Insira seu nome"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          erro={erros.nome}
        />
        <CampoTexto
          rotulo="Empresa"
          autoComplete="organization"
          placeholder="Insira o nome da sua empresa"
          value={nomeEmpresa}
          onChange={(e) => setNomeEmpresa(e.target.value)}
          erro={erros.nome_empresa}
        />
        <div className={styles.campo}>
          <label htmlFor="tipo-negocio" className={styles.rotulo}>
            Tipo de negócio
          </label>
          <select
            id="tipo-negocio"
            className={`${styles.selecao} ${erros.id_tipo_negocio ? styles.selecaoComErro : ''}`}
            value={idTipo}
            onChange={(e) => setIdTipo(e.target.value)}
            aria-invalid={erros.id_tipo_negocio ? true : undefined}
            aria-describedby={erros.id_tipo_negocio ? 'tipo-negocio-erro' : undefined}
          >
            <option value="">Selecione…</option>
            {tipos.map((t) => (
              <option key={t.id_tipo_negocio} value={t.id_tipo_negocio}>
                {t.nome}
              </option>
            ))}
          </select>
          {erros.id_tipo_negocio && (
            <p id="tipo-negocio-erro" className={styles.erro}>
              {erros.id_tipo_negocio}
            </p>
          )}
        </div>
        <div className={styles.campo}>
          <label className={styles.aceite}>
            <input
              type="checkbox"
              checked={aceite}
              onChange={(e) => setAceite(e.target.checked)}
              aria-invalid={erros.aceite_termos ? true : undefined}
              aria-describedby={erros.aceite_termos ? 'aceite-erro' : undefined}
            />
            <span>
              Li e aceito os{' '}
              <Link href="/termos" target="_blank">
                Termos de Uso
              </Link>{' '}
              e a{' '}
              <Link href="/privacidade" target="_blank">
                Política de Privacidade
              </Link>
              .
            </span>
          </label>
          {erros.aceite_termos && (
            <p id="aceite-erro" className={styles.erro}>
              {erros.aceite_termos}
            </p>
          )}
        </div>
      </Etapa>
    );
  }

  return (
    <Etapa
      key="concluido"
      icone={<IconeCheck />}
      titulo={<Destaque>Cadastro concluído!</Destaque>}
      subtitulo="Sua loja foi criada. Agora é só cadastrar seus produtos."
      progresso={1}
      rodape={
        <Botao larguraTotal onClick={() => router.push('/app')}>
          Ok!
        </Botao>
      }
    />
  );
}
