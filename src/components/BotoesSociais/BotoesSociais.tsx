import { IconeApple, IconeGoogle } from '@/components/Icones/Icones';
import styles from './BotoesSociais.module.css';

/**
 * "ou" + botões de login social. Google entra na Fase 6; Apple fica "Em breve"
 * (exige conta paga de desenvolvedor Apple). Por enquanto os dois ficam desabilitados.
 */
export function BotoesSociais({ verbo }: { verbo: 'Continuar' | 'Entrar' }) {
  return (
    <div className={styles.sociais}>
      <p className={styles.ou}>
        <span>ou</span>
      </p>
      <div className={styles.botoes}>
        <button type="button" className={styles.botao} disabled aria-describedby="sociais-em-breve">
          {verbo} com <IconeApple tamanho={18} />
          <span className="somente-leitor-de-tela">Apple</span>
        </button>
        <button type="button" className={styles.botao} disabled aria-describedby="sociais-em-breve">
          {verbo} com <IconeGoogle tamanho={18} />
          <span className="somente-leitor-de-tela">Google</span>
        </button>
      </div>
      <p id="sociais-em-breve" className={styles.emBreve}>
        Em breve
      </p>
    </div>
  );
}
