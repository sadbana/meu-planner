import type { ComponentType } from 'react';
import { IconeAgenda, IconeHoje, IconeLousa, IconePostIt, IconeTarefas } from './Icones';

export type Aba = 'hoje' | 'agenda' | 'tarefas' | 'lousa' | 'postits';

export const ABAS: { id: Aba; rotulo: string; Icone: ComponentType<{ tamanho?: number }> }[] = [
  { id: 'hoje', rotulo: 'Hoje', Icone: IconeHoje },
  { id: 'agenda', rotulo: 'Agenda', Icone: IconeAgenda },
  { id: 'tarefas', rotulo: 'Tarefas', Icone: IconeTarefas },
  { id: 'lousa', rotulo: 'Lousa', Icone: IconeLousa },
  { id: 'postits', rotulo: 'Post-its', Icone: IconePostIt },
];

export function Navegacao({ ativa }: { ativa: Aba }) {
  return (
    <nav className="navegacao" aria-label="Seções do planner">
      <span className="navegacao__marca" aria-hidden="true">
        Meu Planner
      </span>
      <ul className="navegacao__lista">
        {ABAS.map(({ id, rotulo, Icone }) => (
          <li key={id}>
            <a
              href={`#/${id}`}
              className="navegacao__item"
              aria-current={ativa === id ? 'page' : undefined}
            >
              <span className="navegacao__icone">
                <Icone tamanho={24} />
              </span>
              <span>{rotulo}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
