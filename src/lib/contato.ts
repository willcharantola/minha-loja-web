/**
 * WhatsApp e Instagram: o banco guarda o link completo; a tela mostra e aceita
 * só o número (WhatsApp) ou o @usuario (Instagram).
 */

import { formatarPreco } from './dinheiro';

const PREFIXO_WHATSAPP = 'https://wa.me/55';
const PREFIXO_INSTAGRAM = 'https://www.instagram.com/';

/** "(67) 99234-5567" -> "https://wa.me/5567992345567"; "" -> null; inválido -> undefined. */
export function whatsappParaLink(texto: string): string | null | undefined {
  let digitos = texto.replace(/\D/g, '');
  if (!digitos) return null;
  if (digitos.length >= 12 && digitos.startsWith('55')) digitos = digitos.slice(2);
  if (!/^[1-9]\d{9,10}$/.test(digitos)) return undefined;
  return `${PREFIXO_WHATSAPP}${digitos}`;
}

/** "https://wa.me/5567992345567" -> "67 99234-5567" */
export function numeroDoWhatsapp(link: string | null): string {
  if (!link?.startsWith(PREFIXO_WHATSAPP)) return '';
  const d = link.slice(PREFIXO_WHATSAPP.length);
  return `${d.slice(0, 2)} ${d.slice(2, -4)}-${d.slice(-4)}`;
}

/** "@thethe", "thethe" ou "instagram.com/thethe" -> link; "" -> null; inválido -> undefined. */
export function instagramParaLink(texto: string): string | null | undefined {
  const usuario = texto
    .trim()
    .replace(/^(https?:\/\/)?(www\.)?instagram\.com\//i, '')
    .replace(/^@/, '')
    .replace(/\/+$/, '');
  if (!usuario) return null;
  if (!/^[A-Za-z0-9._]{1,30}$/.test(usuario)) return undefined;
  return `${PREFIXO_INSTAGRAM}${usuario}`;
}

/** "https://www.instagram.com/thethe" -> "@thethe" */
export function usuarioDoInstagram(link: string | null): string {
  return link?.startsWith(PREFIXO_INSTAGRAM) ? `@${link.slice(PREFIXO_INSTAGRAM.length)}` : '';
}

/**
 * Link do botão "Pedir pelo WhatsApp", com a mensagem pronta:
 * "Olá! Vi o produto Forminha 1 (R$ 18,90) na sua loja e gostaria de pedir."
 */
export function linkDePedido(linkWhatsapp: string, produto: { nome: string; preco: string }): string {
  const preco = formatarPreco(produto.preco).replace(/\s/g, ' '); // o Intl usa espaço não separável
  const mensagem = `Olá! Vi o produto ${produto.nome} (${preco}) na sua loja e gostaria de pedir.`;
  return `${linkWhatsapp}?text=${encodeURIComponent(mensagem)}`;
}
