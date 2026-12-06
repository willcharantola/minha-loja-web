import type { Metadata } from 'next';
import { PaginaTexto } from '@/components/PaginaTexto/PaginaTexto';
import { APP_NAME } from '@/config/app';

export const metadata: Metadata = { title: 'Política de Privacidade' };

export default function PaginaPrivacidade() {
  return (
    <PaginaTexto titulo="Política de Privacidade">
      <p>
        Esta política explica como o {APP_NAME} trata os seus dados pessoais, em conformidade com a Lei Geral
        de Proteção de Dados (Lei nº 13.709/2018 — LGPD).
      </p>
      <h2>1. Dados que coletamos</h2>
      <p>
        Nome, e-mail, telefone (opcional), senha (guardada de forma irreversível), dados do seu negócio e as
        imagens que você enviar.
      </p>
      <h2>2. Para que usamos</h2>
      <p>
        Para criar e manter sua conta, exibir a página pública da sua loja, cobrar a assinatura e falar com
        você sobre o serviço.
      </p>
      <h2>3. Compartilhamento</h2>
      <p>
        Os dados da sua loja (nome, produtos, contatos) ficam públicos na página da loja, porque esse é o
        objetivo do serviço. Os demais dados só são compartilhados com fornecedores necessários ao
        funcionamento (hospedagem, pagamentos, envio de e-mails).
      </p>
      <h2>4. Seus direitos</h2>
      <p>
        Você pode acessar, corrigir e excluir seus dados. Ao excluir a conta, removemos seus dados pessoais e
        os da sua loja, mantendo apenas o histórico de cobrança exigido por lei, de forma anonimizada.
      </p>
      <h2>5. Contato</h2>
      <p>Dúvidas sobre privacidade: fale com o suporte.</p>
    </PaginaTexto>
  );
}
