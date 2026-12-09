import { describe, expect, it } from 'vitest';
import { corDoTextoSobre, hexParaMatiz, matizParaHex } from './cor';

describe('cor', () => {
  it('gera hexadecimal no formato do banco', () => {
    for (const matiz of [0, 60, 120, 200, 300, 359]) {
      expect(matizParaHex(matiz)).toMatch(/^#[0-9A-F]{6}$/);
    }
  });

  it('ida e volta da matiz', () => {
    for (const matiz of [0, 45, 140, 210, 330]) {
      expect(Math.abs(hexParaMatiz(matizParaHex(matiz)) - matiz)).toBeLessThanOrEqual(1);
    }
  });

  it('escolhe texto legível', () => {
    expect(corDoTextoSobre('#1E3A8A')).toBe('#FFFFFF');
    expect(corDoTextoSobre('#FACC15')).toBe('#111827');
    expect(corDoTextoSobre('#FFFFFF')).toBe('#111827');
  });
});
