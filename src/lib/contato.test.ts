import { describe, expect, it } from 'vitest';
import {
  instagramParaLink,
  linkDePedido,
  numeroDoWhatsapp,
  usuarioDoInstagram,
  whatsappParaLink,
} from './contato';

describe('WhatsApp', () => {
  it.each([
    ['67 99234-5567', 'https://wa.me/5567992345567'],
    ['(67) 9923-4556', 'https://wa.me/556799234556'],
    ['+55 67 99234-5567', 'https://wa.me/5567992345567'],
    ['55 9923-4556', 'https://wa.me/555599234556'], // DDD 55 (RS), sem código do país
  ])('%s -> %s', (texto, link) => {
    expect(whatsappParaLink(texto)).toBe(link);
  });

  it('vazio limpa; número incompleto é inválido', () => {
    expect(whatsappParaLink('  ')).toBeNull();
    expect(whatsappParaLink('99234-5567')).toBeUndefined();
    expect(whatsappParaLink('07 99234-5567')).toBeUndefined();
  });

  it('mostra o número salvo', () => {
    expect(numeroDoWhatsapp('https://wa.me/5567992345567')).toBe('67 99234-5567');
    expect(numeroDoWhatsapp(null)).toBe('');
  });
});

describe('Instagram', () => {
  it.each(['@thethe', 'thethe', 'https://www.instagram.com/thethe/', 'instagram.com/thethe'])(
    '%s -> link',
    (texto) => {
      expect(instagramParaLink(texto)).toBe('https://www.instagram.com/thethe');
    },
  );

  it('vazio limpa; caracteres inválidos recusa', () => {
    expect(instagramParaLink('')).toBeNull();
    expect(instagramParaLink('@the the')).toBeUndefined();
  });

  it('mostra o @usuario salvo', () => {
    expect(usuarioDoInstagram('https://www.instagram.com/thethe')).toBe('@thethe');
  });
});

describe('linkDePedido', () => {
  it('abre o WhatsApp da loja com a mensagem pronta', () => {
    const link = linkDePedido('https://wa.me/5567992345567', { nome: 'Forminha 1', preco: '18.90' });
    const url = new URL(link);
    expect(url.origin + url.pathname).toBe('https://wa.me/5567992345567');
    expect(url.searchParams.get('text')).toBe(
      'Olá! Vi o produto Forminha 1 (R$ 18,90) na sua loja e gostaria de pedir.',
    );
  });

  it('codifica caracteres especiais do nome', () => {
    const link = linkDePedido('https://wa.me/5567992345567', { nome: 'Bolo & Cia #1', preco: '1234.5' });
    expect(link).not.toMatch(/[&#] /);
    expect(new URL(link).searchParams.get('text')).toContain('Bolo & Cia #1 (R$ 1.234,50)');
  });
});
