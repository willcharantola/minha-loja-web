import { describe, expect, it } from 'vitest';
import { slugValido, tagDaLoja } from './slug';

describe('slugValido', () => {
  it.each(['thethe-forminhas', 'loja2', 'a1-b2-c3'])('%s é válido', (slug) => {
    expect(slugValido(slug)).toBe(true);
  });

  it.each(['robots.txt', 'Loja', '-loja', 'loja-', 'lo--ja', 'caf%C3%A9', '', 'a'.repeat(51)])(
    '%s é inválido',
    (slug) => {
      expect(slugValido(slug)).toBe(false);
    },
  );

  it('monta a tag de cache da loja', () => {
    expect(tagDaLoja('thethe')).toBe('loja:thethe');
  });
});
