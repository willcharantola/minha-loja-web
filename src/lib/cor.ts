/**
 * Cor da loja escolhida por um seletor de matiz (como na tela de Ajustes).
 * Saturação e luminosidade são fixas para a cor ficar viva e legível.
 */
const SATURACAO = 0.65;
const LUMINOSIDADE = 0.42;

/** Matiz (0–359) -> "#RRGGBB". */
export function matizParaHex(matiz: number): string {
  const a = SATURACAO * Math.min(LUMINOSIDADE, 1 - LUMINOSIDADE);
  const canal = (n: number) => {
    const k = (n + matiz / 30) % 12;
    const valor = LUMINOSIDADE - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(valor * 255)
      .toString(16)
      .padStart(2, '0');
  };
  return `#${canal(0)}${canal(8)}${canal(4)}`.toUpperCase();
}

function canais(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** "#RRGGBB" -> matiz (0–359), para posicionar o seletor na cor salva. */
export function hexParaMatiz(hex: string): number {
  const [r, g, b] = canais(hex).map((c) => c / 255);
  const max = Math.max(r, g, b);
  const d = max - Math.min(r, g, b);
  if (d === 0) return 0;
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return Math.round((h * 60 + 360) % 360);
}

/** Texto legível sobre a cor: branco ou quase preto, pelo contraste WCAG. */
export function corDoTextoSobre(hex: string): '#FFFFFF' | '#111827' {
  const lum = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  const [r, g, b] = canais(hex).map(lum);
  const l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const contrasteBranco = 1.05 / (l + 0.05);
  const contrastePreto = (l + 0.05) / (0.0092 + 0.05); // luminância de #111827
  return contrasteBranco >= contrastePreto ? '#FFFFFF' : '#111827';
}

/**
 * Cor de destaque de quem não escolheu uma (igual a --cor-verde-escuro em globals.css). Só para
 * onde CSS não chega, como a imagem de prévia gerada com next/og.
 */
export const COR_PADRAO_LOJA = '#15803D';
