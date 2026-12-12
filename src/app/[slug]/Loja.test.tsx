import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LOJA_PUBLICA } from '@/test/dados';
import type { LojaPublica } from '@/types/api';
import { Loja, textoHorario } from './Loja';
import { abasDaLoja } from './ProdutosDaLoja';

const loja = (alteracoes: Partial<LojaPublica> = {}): LojaPublica => ({ ...LOJA_PUBLICA, ...alteracoes });

describe('Loja (página pública)', () => {
  it('mostra o nome sem o tipo de negócio e as abas "Todos", categorias e "Outros"', () => {
    render(<Loja loja={loja()} />);

    expect(screen.getByRole('heading', { level: 1, name: 'Thethê Forminhas' })).toBeInTheDocument();
    expect(screen.queryByText('Confeitaria')).not.toBeInTheDocument();

    const abas = within(screen.getByRole('group', { name: 'Filtrar por categoria' })).getAllByRole('button');
    expect(abas.map((a) => a.textContent)).toEqual(['Todos', 'Aniversários', 'Casamentos', 'Outros']);
    expect(abas[0]).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getAllByRole('article')).toHaveLength(3);
  });

  it('filtra os produtos pela aba escolhida', () => {
    render(<Loja loja={loja()} />);
    const nomes = () =>
      screen.getAllByRole('article').map((a) => within(a).getByRole('heading', { level: 3 }).textContent);

    fireEvent.click(screen.getByRole('button', { name: 'Casamentos' }));
    expect(screen.getByRole('button', { name: 'Casamentos' })).toHaveAttribute('aria-pressed', 'true');
    expect(nomes()).toEqual(['Forminha 1']);

    fireEvent.click(screen.getByRole('button', { name: 'Outros' }));
    expect(nomes()).toEqual(['Vela']);

    fireEvent.click(screen.getByRole('button', { name: 'Todos' }));
    expect(nomes()).toEqual(['Forminha 2', 'Forminha 1', 'Vela']);
  });

  it('cada produto tem a foto principal, nome, descrição, preço e o botão de pedir', () => {
    render(<Loja loja={loja()} />);

    const produto = screen.getByRole('article', { name: 'Forminha 2' });
    expect(within(produto).getByText('R$ 29,90')).toBeInTheDocument();
    expect(within(produto).getByText('Pacote com 50.')).toBeInTheDocument();
    expect(within(produto).getAllByRole('img')).toHaveLength(1);
    expect(within(produto).getByRole('img', { name: 'Forminha 2' })).toHaveAttribute(
      'src',
      'http://localhost:3001/uploads/a.png',
    );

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

  it('sem produtos mostra um aviso e nenhuma aba', () => {
    render(<Loja loja={loja({ produtos: [], categorias: [] })} />);
    expect(screen.getByText(/ainda não tem produtos à mostra/)).toBeInTheDocument();
    expect(screen.queryByRole('group')).not.toBeInTheDocument();
  });
});

describe('abasDaLoja', () => {
  it('sem categorias, só "Todos" (as abas nem aparecem)', () => {
    expect(abasDaLoja(loja({ categorias: [] })).map((a) => a.rotulo)).toEqual(['Todos']);
  });

  it('sem produtos sem categoria, não há "Outros"', () => {
    const produtos = LOJA_PUBLICA.produtos.filter((p) => p.id_categoria !== null);
    expect(abasDaLoja(loja({ produtos })).map((a) => a.rotulo)).toEqual([
      'Todos',
      'Aniversários',
      'Casamentos',
    ]);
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
