import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LOJA_PUBLICA } from '@/test/dados';
import type { LojaPublica } from '@/types/api';
import { agruparProdutos, Loja, textoHorario } from './Loja';

const loja = (alteracoes: Partial<LojaPublica> = {}): LojaPublica => ({ ...LOJA_PUBLICA, ...alteracoes });

describe('Loja (página pública)', () => {
  it('mostra a identidade, as categorias na ordem do lojista e "Outros" no fim', () => {
    render(<Loja loja={loja()} />);

    expect(screen.getByRole('heading', { level: 1, name: 'Thethê Forminhas' })).toBeInTheDocument();
    expect(screen.getByText('Confeitaria')).toBeInTheDocument();

    const nav = screen.getByRole('navigation', { name: 'Categorias' });
    expect(
      within(nav)
        .getAllByRole('link')
        .map((a) => a.textContent),
    ).toEqual(['Aniversários', 'Casamentos', 'Outros']);
    expect(within(nav).getByRole('link', { name: 'Casamentos' })).toHaveAttribute('href', '#categoria-10');

    const titulos = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent);
    expect(titulos).toEqual(['Aniversários', 'Casamentos', 'Outros', 'Como comprar']);
  });

  it('cada produto tem foto, preço e o botão de pedir com a mensagem pronta', () => {
    render(<Loja loja={loja()} />);

    const produto = screen.getByRole('article', { name: 'Forminha 2' });
    expect(within(produto).getByText('R$ 29,90')).toBeInTheDocument();
    expect(within(produto).getByText('Pacote com 50.')).toBeInTheDocument();
    expect(within(produto).getByRole('img', { name: 'Forminha 2' })).toHaveAttribute(
      'src',
      'http://localhost:3001/uploads/a.png',
    );
    expect(within(produto).getByRole('region', { name: 'Fotos de Forminha 2' })).toBeInTheDocument();

    const pedir = within(produto).getByRole('link', { name: 'Pedir pelo WhatsApp: Forminha 2' });
    const url = new URL(pedir.getAttribute('href')!);
    expect(url.searchParams.get('text')).toBe(
      'Olá! Vi o produto Forminha 2 (R$ 29,90) na sua loja e gostaria de pedir.',
    );
    expect(pedir).toHaveAttribute('target', '_blank');
    expect(pedir).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('sem WhatsApp não há botão de pedir nem de contato', () => {
    render(<Loja loja={loja({ link_whatsapp: null })} />);
    expect(screen.queryByRole('link', { name: /WhatsApp/ })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Instagram @thethe' })).toBeInTheDocument();
  });

  it('mostra entrega, horários, retirada e formas de pagamento', () => {
    render(<Loja loja={loja()} />);
    expect(screen.getByText('Fazemos entregas (taxa de R$ 5,00).')).toBeInTheDocument();
    expect(screen.getByText('Das 13:00 às 21:00')).toBeInTheDocument();
    expect(screen.getByText('Retirada: Rua das Marias, 123')).toBeInTheDocument();
    expect(screen.getByText('Pix')).toBeInTheDocument();
    expect(screen.getByText('Dinheiro')).toBeInTheDocument();
  });

  it('aplica a cor da loja com texto de bom contraste', () => {
    const { container } = render(<Loja loja={loja({ cor_base: '#E0C020' })} />);
    const pagina = container.firstElementChild as HTMLElement;
    expect(pagina.style.getPropertyValue('--cor-destaque')).toBe('#E0C020');
    expect(pagina.style.getPropertyValue('--cor-texto-sobre-destaque')).toBe('#111827');
  });

  it('sem produtos mostra um aviso e sem a navegação de categorias', () => {
    render(<Loja loja={loja({ produtos: [], categorias: [] })} />);
    expect(screen.getByText(/ainda não tem produtos à mostra/)).toBeInTheDocument();
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
  });
});

describe('agruparProdutos', () => {
  it('sem categorias, todos ficam em "Produtos"', () => {
    const grupos = agruparProdutos(loja({ categorias: [] }));
    expect(grupos.map((g) => [g.titulo, g.produtos.length])).toEqual([['Produtos', 3]]);
  });
});

describe('textoHorario', () => {
  const entrega = LOJA_PUBLICA.entrega;
  it.each([
    ['13:00', '21:00', 'Das 13:00 às 21:00'],
    ['13:00', null, 'A partir das 13:00'],
    [null, '21:00', 'Até as 21:00'],
    [null, null, null],
  ])('%s–%s', (horario_inicio, horario_fim, esperado) => {
    expect(textoHorario({ ...entrega, horario_inicio, horario_fim })).toBe(esperado);
  });
});
