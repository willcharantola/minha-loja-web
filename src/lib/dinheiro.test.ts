import { describe, expect, it } from 'vitest';
import { formatarPreco, precoParaApi, precoParaCampo } from './dinheiro';

describe('dinheiro', () => {
  it('formata em reais', () => {
    expect(formatarPreco('18.90').replace(/\s/g, ' ')).toBe('R$ 18,90');
    expect(formatarPreco('1234.5').replace(/\s/g, ' ')).toBe('R$ 1.234,50');
  });

  it.each([
    ['18,90', '18.90'],
    ['18.90', '18.90'],
    ['18', '18.00'],
    ['18,9', '18.90'],
    ['R$ 1.234,56', '1234.56'],
    ['1.234', '1234.00'],
    ['0,5', '0.50'],
    ['007', '7.00'],
  ])('precoParaApi(%s) = %s', (texto, esperado) => {
    expect(precoParaApi(texto)).toBe(esperado);
  });

  it.each(['', 'abc', '18,999', '-5', '1,2,3', '123456789'])('recusa "%s"', (texto) => {
    expect(precoParaApi(texto)).toBeNull();
  });

  it('prepara o valor para o campo', () => {
    expect(precoParaCampo('18.90')).toBe('18,90');
    expect(precoParaCampo(null)).toBe('');
  });
});
