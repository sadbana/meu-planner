import { NOME_PRIORIDADE } from '../../lib/tarefas';
import type { Prioridade } from '../../lib/tipos';

const ORDEM: Prioridade[] = ['baixa', 'media', 'alta'];

export function SeletorPrioridade({
  valor,
  aoMudar,
  nome,
}: {
  valor: Prioridade;
  aoMudar: (p: Prioridade) => void;
  nome: string;
}) {
  return (
    <div className="seletor seletor--prioridade" role="radiogroup" aria-label="Prioridade">
      {ORDEM.map((p) => (
        <label key={p} className="seletor__opcao seletor__opcao--radio">
          <input type="radio" name={nome} value={p} checked={valor === p} onChange={() => aoMudar(p)} />
          <span>{NOME_PRIORIDADE[p]}</span>
        </label>
      ))}
    </div>
  );
}
