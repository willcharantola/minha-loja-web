/* eslint-disable @next/next/no-img-element -- next/og só entende <img> */
import { ImageResponse } from 'next/og';
import { APP_NAME, APP_URL } from '@/config/app';
import { COR_PADRAO_LOJA, corDoTextoSobre } from '@/lib/cor';
import { buscarPaginaPublica } from '@/lib/loja-publica';

export const alt = 'Prévia da loja';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

/** O gerador de imagens só lê PNG e JPEG (WEBP não); logos em outro formato viram a inicial. */
const TIPOS_SUPORTADOS = ['image/png', 'image/jpeg'];
const TAMANHO_MAXIMO_LOGO = 2 * 1024 * 1024;

async function logoComoDataUrl(url: string | null): Promise<string | null> {
  if (!url) return null;
  try {
    const resposta = await fetch(url, { signal: AbortSignal.timeout(3000) });
    const tipo = resposta.headers.get('content-type')?.split(';')[0] ?? '';
    if (!resposta.ok || !TIPOS_SUPORTADOS.includes(tipo)) return null;
    const bytes = Buffer.from(await resposta.arrayBuffer());
    if (bytes.length > TAMANHO_MAXIMO_LOGO) return null;
    return `data:${tipo};base64,${bytes.toString('base64')}`;
  } catch {
    return null; // sem logo a prévia ainda sai, com a inicial
  }
}

/** Imagem de prévia (WhatsApp, Instagram, Facebook): logo, nome e cor da loja. */
export default async function ImagemDePrevia({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const loja = (await buscarPaginaPublica(slug.toLowerCase()))?.loja ?? null;

  const cor = loja?.cor_base ?? COR_PADRAO_LOJA;
  const texto = corDoTextoSobre(cor);
  const nome = loja?.nome ?? APP_NAME;
  const logo = await logoComoDataUrl(loja?.url_logo ?? null);
  const endereco = `${APP_URL.replace(/^https?:\/\//, '')}/${loja?.slug ?? ''}`;

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 32,
        padding: 64,
        background: cor,
        color: texto,
      }}
    >
      {logo ? (
        <img
          src={logo}
          width={220}
          height={220}
          alt=""
          style={{ borderRadius: 110, border: '8px solid #FFFFFF', objectFit: 'cover' }}
        />
      ) : (
        <div
          style={{
            width: 220,
            height: 220,
            borderRadius: 110,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 110,
            fontWeight: 700,
            color: cor,
            background: '#FFFFFF',
          }}
        >
          {nome.trim().charAt(0).toUpperCase()}
        </div>
      )}
      <div
        style={{
          display: 'flex',
          textAlign: 'center',
          fontSize: nome.length > 28 ? 60 : 76,
          fontWeight: 700,
          lineHeight: 1.1,
        }}
      >
        {nome}
      </div>
      {loja && (
        <div style={{ display: 'flex', fontSize: 34, opacity: 0.9 }}>
          {loja.tipo_negocio} · {endereco}
        </div>
      )}
    </div>,
    size,
  );
}
