import { NOME_PRIORIDADE, rotuloPrazo, situacaoPrazo } from '../../lib/tarefas';
import type { DataISO, Tarefa } from '../../lib/tipos';

interface Props {
  tarefa: Tarefa;
  hoje: DataISO;
  aoAlternar: (id: string) => void;
  aoAbrir: (t: Tarefa) => void;
}

export function ItemTarefa({ tarefa: t, hoje, aoAlternar, aoAbrir }: Props) {
  const situacao = situacaoPrazo(t, hoje);
  return (
    <li className={`tarefa${t.concluida ? ' tarefa--concluida' : ''}`}>
      <label className="caixa">
        <input
          type="checkbox"
          checked={t.concluida}
          onChange={() => aoAlternar(t.id)}
          aria-label={`${t.concluida ? 'Desmarcar' : 'Concluir'} “${t.titulo}”`}
        />
        <span className="caixa__visual" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="18" height="18">
            <path d="M6.5 6.5c3.6 3.4 7.4 7.6 11 11M17.5 6c-3.8 3.9-7.3 7.8-11 11.5" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
          </svg>
        </span>
      </label>
      <button type="button" className="tarefa__corpo" onClick={() => aoAbrir(t)}>
        <span className="tarefa__titulo">{t.titulo}</span>
        <span className="tarefa__meta">
          <span className={`etiqueta etiqueta--${t.prioridade}`}>{NOME_PRIORIDADE[t.prioridade]}</span>
          {t.data && (
            <span className={`tarefa__prazo${!t.concluida && situacao === 'atrasada' ? ' tarefa__prazo--atrasada' : ''}`}>
              {!t.concluida && situacao === 'atrasada' && 'Atrasada · '}
              {rotuloPrazo(t.data, hoje)}
            </span>
          )}
        </span>
      </button>
    </li>
  );
}
