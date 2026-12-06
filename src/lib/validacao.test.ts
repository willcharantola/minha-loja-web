import { describe, expect, it } from 'vitest';
import { destinoSeguro, validarConfirmacao, validarEmail, validarSenhaNova } from './validacao';

describe('validacao', () => {
  it('valida e-mail', () => {
    expect(validarEmail('')).toBe('Informe seu e-mail.');
    expect(validarEmail('joao@')).toBe('Informe um e-mail válido.');
    expect(validarEmail(' joao@ex.com ')).toBeNull();
  });

  it('valida senha e confirmação', () => {
    expect(validarSenhaNova('1234567')).toMatch(/8 caracteres/);
    expect(validarSenhaNova('12345678')).toBeNull();
    expect(validarConfirmacao('12345678', '12345679')).toBe('As senhas não são iguais.');
    expect(validarConfirmacao('12345678', '12345678')).toBeNull();
  });

  it.each([
    ['/app/produtos/novo', '/app/produtos/novo'],
    ['/app', '/app'],
    [null, '/app'],
    ['https://site-malicioso.com', '/app'],
    ['//site-malicioso.com', '/app'],
    ['/entrar', '/app'],
    ['/application', '/app'],
  ])('destinoSeguro(%s) = %s', (entrada, esperado) => {
    expect(destinoSeguro(entrada)).toBe(esperado);
  });
});
