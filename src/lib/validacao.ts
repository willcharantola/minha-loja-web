/**
 * Validações dos formulários, equivalentes às dos DTOs da API (class-validator).
 * Cada função devolve a mensagem de erro em português, ou null se estiver tudo certo.
 */

export const TAMANHO_MINIMO_SENHA = 8;

const FORMATO_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validarEmail(email: string): string | null {
  const valor = email.trim();
  if (!valor) return 'Informe seu e-mail.';
  if (valor.length > 255 || !FORMATO_EMAIL.test(valor)) return 'Informe um e-mail válido.';
  return null;
}

export function validarSenhaNova(senha: string): string | null {
  if (!senha) return 'Informe uma senha.';
  if (senha.length < TAMANHO_MINIMO_SENHA)
    return `A senha deve ter pelo menos ${TAMANHO_MINIMO_SENHA} caracteres.`;
  if (senha.length > 128) return 'A senha pode ter no máximo 128 caracteres.';
  return null;
}

export function validarConfirmacao(senha: string, confirmacao: string): string | null {
  if (!confirmacao) return 'Confirme sua senha.';
  if (senha !== confirmacao) return 'As senhas não são iguais.';
  return null;
}

export function validarTexto(valor: string, rotulo: string, minimo = 2, maximo = 100): string | null {
  const texto = valor.trim();
  if (!texto) return `Informe ${rotulo}.`;
  if (texto.length < minimo || texto.length > maximo) {
    return `Deve ter entre ${minimo} e ${maximo} caracteres.`;
  }
  return null;
}

export function validarCodigo(codigo: string): string | null {
  return /^\d{6}$/.test(codigo) ? null : 'Digite os 6 números do código.';
}

/**
 * Destino depois do login: só aceita caminhos internos da área logada, para que um link
 * malicioso (?redirecionar=https://outro-site) não leve o usuário para fora.
 */
export function destinoSeguro(destino: string | null | undefined): string {
  if (destino && /^\/app(\/[\w\-/]*)?$/.test(destino)) return destino;
  return '/app';
}
