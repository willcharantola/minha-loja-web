/**
 * Preços: a API trafega texto com ponto ("18.90"); a tela mostra e aceita o formato brasileiro.
 * Nunca convertemos preço para number em cálculos (só para formatar).
 */

const FORMATADOR = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

/** "18.90" -> "R$ 18,90" */
export function formatarPreco(preco: string): string {
  return FORMATADOR.format(Number(preco));
}

/** "18.90" -> "18,90" (valor para preencher o campo de edição) */
export function precoParaCampo(preco: string | null): string {
  return preco ? preco.replace('.', ',') : '';
}

/**
 * Texto digitado -> formato da API ("18.90"), ou null se inválido.
 * Aceita "18,90", "18.90", "18", "1.234,56", "R$ 1.234,56".
 */
export function precoParaApi(texto: string): string | null {
  let valor = texto.replace(/R\$/i, '').replace(/\s/g, '');
  if (!valor) return null;
  if (valor.includes(',')) {
    valor = valor.replace(/\./g, '').replace(',', '.');
  } else if (/^\d{1,3}(\.\d{3})+$/.test(valor)) {
    valor = valor.replace(/\./g, ''); // "1.234" = mil duzentos e trinta e quatro
  }
  if (!/^\d{1,8}(\.\d{1,2})?$/.test(valor)) return null;
  const [inteiro, decimal = ''] = valor.split('.');
  return `${String(Number(inteiro))}.${decimal.padEnd(2, '0')}`;
}
