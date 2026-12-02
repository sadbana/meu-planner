import type { Compromisso } from '../../lib/tipos';

interface Props {
  compromisso: Compromisso;
  aoAbrir: (c: Compromisso) => void;
  compacto?: boolean;
}

/** Item de compromisso usado nas listas (semana, mês e página Hoje). */
export function CartaoCompromisso({ compromisso: c, aoAbrir, compacto }: Props) {
  return (
    <button type="button" className={`compromisso${compacto ? ' compromisso--compacto' : ''}`} onClick={() => aoAbrir(c)}>
      <span className="compromisso__hora">
        {c.inicio}
        <span className="compromisso__hora-fim">{c.fim}</span>
      </span>
      <span className="compromisso__texto">
        <span className="compromisso__titulo">{c.titulo}</span>
        {!compacto && c.observacao && <span className="compromisso__obs">{c.observacao}</span>}
      </span>
    </button>
  );
}
