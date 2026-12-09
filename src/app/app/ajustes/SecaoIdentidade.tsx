'use client';

import { useId, useRef, useState } from 'react';
import { Botao } from '@/components/Botao/Botao';
import { Aviso } from '@/components/Cartao/Cartao';
import { CampoTexto } from '@/components/CampoTexto/CampoTexto';
import { IconeCamera, IconeInstagram, IconeWhatsapp } from '@/components/Icones/Icones';
import { api, ErroApi } from '@/lib/api';
import { hexParaMatiz, matizParaHex } from '@/lib/cor';
import { instagramParaLink, numeroDoWhatsapp, usuarioDoInstagram, whatsappParaLink } from '@/lib/contato';
import { useMensagemDeErro } from '@/lib/sessao';
import { enviarImagem, TIPOS_IMAGEM } from '@/lib/upload';
import type { AtualizarNegocio, Negocio } from '@/types/api';
import styles from './Ajustes.module.css';

interface Props {
  negocio: Negocio;
  aoAtualizar: (negocio: Negocio) => void;
}

type Campo = 'nome' | 'link_instagram' | 'link_whatsapp' | 'cor_base';

/** Capa, logo (salvas na hora) e o formulário com nome, Instagram, WhatsApp e cor. */
export function SecaoIdentidade({ negocio, aoAtualizar }: Props) {
  const mensagemDeErro = useMensagemDeErro();
  const idCor = useId();
  const entradaCapa = useRef<HTMLInputElement>(null);
  const entradaLogo = useRef<HTMLInputElement>(null);

  const [nome, setNome] = useState(negocio.nome);
  const [instagram, setInstagram] = useState(usuarioDoInstagram(negocio.link_instagram));
  const [whatsapp, setWhatsapp] = useState(numeroDoWhatsapp(negocio.link_whatsapp));
  const [cor, setCor] = useState<string | null>(negocio.cor_base);
  const [erros, setErros] = useState<Partial<Record<Campo, string>>>({});
  const [resultado, setResultado] = useState<{ tipo: 'sucesso' | 'erro'; texto: string } | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [enviando, setEnviando] = useState<'capa' | 'logo' | null>(null);

  const patch = (corpo: AtualizarNegocio) => api<Negocio>('/negocio', { metodo: 'PATCH', corpo });

  const trocarImagem = async (tipo: 'capa' | 'logo', arquivo: File | undefined) => {
    if (!arquivo) return;
    setEnviando(tipo);
    setResultado(null);
    try {
      const url = await enviarImagem(arquivo, tipo);
      aoAtualizar(await patch(tipo === 'capa' ? { url_capa: url } : { url_logo: url }));
      setResultado({ tipo: 'sucesso', texto: tipo === 'capa' ? 'Capa atualizada.' : 'Logo atualizada.' });
    } catch (e) {
      setResultado({ tipo: 'erro', texto: mensagemDeErro(e) });
    } finally {
      setEnviando(null);
    }
  };

  const removerImagem = async (tipo: 'capa' | 'logo') => {
    setEnviando(tipo);
    try {
      aoAtualizar(await patch(tipo === 'capa' ? { url_capa: null } : { url_logo: null }));
    } catch (e) {
      setResultado({ tipo: 'erro', texto: mensagemDeErro(e) });
    } finally {
      setEnviando(null);
    }
  };

  const salvar = async () => {
    setResultado(null);
    const linkInstagram = instagramParaLink(instagram);
    const linkWhatsapp = whatsappParaLink(whatsapp);
    const novos: typeof erros = {};
    if (nome.trim().length < 2) novos.nome = 'O nome deve ter entre 2 e 100 caracteres.';
    if (linkInstagram === undefined) novos.link_instagram = 'Use só letras, números, ponto e sublinhado.';
    if (linkWhatsapp === undefined) novos.link_whatsapp = 'Informe o número com DDD, ex.: 67 99234-5567.';
    setErros(novos);
    if (Object.keys(novos).length > 0) return;

    setSalvando(true);
    try {
      const atualizado = await patch({
        nome: nome.trim(),
        link_instagram: linkInstagram,
        link_whatsapp: linkWhatsapp,
        cor_base: cor,
      });
      aoAtualizar(atualizado);
      setInstagram(usuarioDoInstagram(atualizado.link_instagram));
      setWhatsapp(numeroDoWhatsapp(atualizado.link_whatsapp));
      setResultado({ tipo: 'sucesso', texto: 'Alterações salvas.' });
    } catch (e) {
      if (e instanceof ErroApi && e.erros.length > 0) {
        setErros(Object.fromEntries(e.erros.map((x) => [x.campo, x.mensagens[0]])));
      } else {
        setResultado({ tipo: 'erro', texto: mensagemDeErro(e) });
      }
    } finally {
      setSalvando(false);
    }
  };

  const matiz = cor ? hexParaMatiz(cor) : 140;

  return (
    <>
      <div className={styles.capa}>
        {negocio.url_capa && (
          // eslint-disable-next-line @next/next/no-img-element -- imagens do usuário
          <img src={negocio.url_capa} alt="Foto de capa da loja" className={styles.imagemCapa} />
        )}
        <div className={styles.botoesImagem}>
          <button
            type="button"
            className={styles.botaoImagem}
            onClick={() => entradaCapa.current?.click()}
            disabled={enviando !== null}
          >
            <IconeCamera tamanho={18} /> {enviando === 'capa' ? 'Enviando…' : 'Trocar capa'}
          </button>
          {negocio.url_capa && (
            <button
              type="button"
              className={styles.botaoImagem}
              onClick={() => void removerImagem('capa')}
              disabled={enviando !== null}
            >
              Remover capa
            </button>
          )}
        </div>

        <div className={styles.logoArea}>
          {negocio.url_logo ? (
            // eslint-disable-next-line @next/next/no-img-element -- imagens do usuário
            <img src={negocio.url_logo} alt="Logo da loja" className={styles.logo} />
          ) : (
            <span className={styles.logoVazia} aria-hidden="true">
              {negocio.nome[0]?.toUpperCase()}
            </span>
          )}
          <button
            type="button"
            className={styles.botaoLogo}
            onClick={() => entradaLogo.current?.click()}
            disabled={enviando !== null}
            aria-label={negocio.url_logo ? 'Trocar logo' : 'Adicionar logo'}
          >
            <IconeCamera tamanho={16} />
          </button>
        </div>
      </div>
      {negocio.url_logo && (
        <Botao variante="texto" className={styles.removerLogo} onClick={() => void removerImagem('logo')}>
          Remover logo
        </Botao>
      )}

      {[
        { ref: entradaCapa, tipo: 'capa' as const },
        { ref: entradaLogo, tipo: 'logo' as const },
      ].map(({ ref, tipo }) => (
        <input
          key={tipo}
          ref={ref}
          type="file"
          accept={TIPOS_IMAGEM.join(',')}
          hidden
          aria-label={tipo === 'capa' ? 'Escolher foto de capa' : 'Escolher logo'}
          onChange={(e) => {
            const arquivo = e.target.files?.[0];
            e.target.value = '';
            void trocarImagem(tipo, arquivo);
          }}
        />
      ))}

      <form
        className={styles.formIdentidade}
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          void salvar();
        }}
      >
        <CampoTexto
          rotulo="Nome da loja"
          maxLength={100}
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          erro={erros.nome}
        />
        <div className={styles.contatos}>
          <div className={styles.contato}>
            <IconeInstagram tamanho={24} className={styles.iconeContato} />
            <CampoTexto
              rotulo="Instagram"
              placeholder="@sualoja"
              autoCapitalize="none"
              value={instagram}
              onChange={(e) => setInstagram(e.target.value)}
              erro={erros.link_instagram}
            />
          </div>
          <div className={styles.contato}>
            <IconeWhatsapp tamanho={24} className={styles.iconeContato} />
            <CampoTexto
              rotulo="WhatsApp"
              type="tel"
              inputMode="tel"
              placeholder="67 99234-5567"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              erro={erros.link_whatsapp}
            />
          </div>
        </div>

        <div className={styles.campoCor}>
          <label htmlFor={idCor} className={styles.rotulo}>
            Cor da loja
          </label>
          <div className={styles.linhaCor}>
            <input
              id={idCor}
              type="range"
              min={0}
              max={359}
              value={matiz}
              className={styles.seletorMatiz}
              onChange={(e) => setCor(matizParaHex(Number(e.target.value)))}
              aria-valuetext={cor ? `Cor ${cor}` : 'Cor padrão'}
            />
            <span
              className={styles.amostra}
              style={cor ? { backgroundColor: cor } : undefined}
              aria-hidden="true"
            />
          </div>
          <p className={styles.ajuda}>
            {cor ? `Cor escolhida: ${cor}. ` : 'Usando a cor padrão. '}A cor aparece na página da sua loja.
            {cor && (
              <>
                {' '}
                <button type="button" className={styles.linkBotao} onClick={() => setCor(null)}>
                  Usar a cor padrão
                </button>
              </>
            )}
          </p>
          {erros.cor_base && <p className={styles.erro}>{erros.cor_base}</p>}
        </div>

        {resultado && <Aviso tipo={resultado.tipo}>{resultado.texto}</Aviso>}
        <Botao type="submit" larguraTotal carregando={salvando}>
          Salvar alterações
        </Botao>
      </form>
    </>
  );
}
