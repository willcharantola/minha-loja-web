import type { Metadata } from 'next';
import { PaginaTexto } from '@/components/PaginaTexto/PaginaTexto';
import { APP_NAME } from '@/config/app';

export const metadata: Metadata = { title: 'Termos de Uso' };

export default function PaginaTermos() {
  return (
    <PaginaTexto titulo="Termos de Uso">
      <p>
        Estes Termos de Uso regulam o uso do {APP_NAME}, plataforma em que pequenos negócios cadastram
        produtos e serviços e os divulgam por meio de um link próprio.
      </p>
      <h2>1. Cadastro</h2>
      <p>
        Para usar a plataforma é preciso criar uma conta com informações verdadeiras. Você é responsável por
        manter sua senha em segredo e por tudo o que for feito com a sua conta.
      </p>
      <h2>2. Conteúdo publicado</h2>
      <p>
        Você é responsável pelos produtos, preços, descrições e imagens que publicar, e garante ter o direito
        de usá-los. Não é permitido publicar conteúdo ilegal, enganoso ou que viole direitos de terceiros.
      </p>
      <h2>3. Assinatura</h2>
      <p>
        O uso da plataforma é oferecido por assinatura mensal, com período de teste gratuito. Sem pagamento, a
        página pública da loja pode ficar indisponível.
      </p>
      <h2>4. Cancelamento</h2>
      <p>Você pode excluir sua conta a qualquer momento pela área “Perfil”.</p>
      <h2>5. Alterações</h2>
      <p>Estes termos podem ser atualizados. Avisaremos sobre mudanças relevantes.</p>
    </PaginaTexto>
  );
}
