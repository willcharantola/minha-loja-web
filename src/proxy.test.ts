import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import { proxy } from './proxy';

describe('proxy (proteção de /app)', () => {
  it('sem cookie de sessão, redireciona para /entrar guardando o destino', () => {
    const resposta = proxy(new NextRequest('http://localhost:3000/app/ajustes'));
    expect(resposta.status).toBe(307);
    expect(resposta.headers.get('location')).toBe(
      'http://localhost:3000/entrar?redirecionar=%2Fapp%2Fajustes',
    );
  });

  it('com cookie de sessão, deixa passar', () => {
    const requisicao = new NextRequest('http://localhost:3000/app', { headers: { cookie: 'sessao=abc' } });
    const resposta = proxy(requisicao);
    expect(resposta.headers.get('location')).toBeNull();
    expect(resposta.headers.get('x-middleware-next')).toBe('1');
  });
});
