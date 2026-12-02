import { useEffect, useState } from 'react';
import { ABAS, Navegacao } from './components/Navegacao';
import type { Aba } from './components/Navegacao';
import { Agenda } from './features/agenda/Agenda';
import type { EstadoAgenda } from './features/agenda/Agenda';
import { Hoje } from './features/hoje/Hoje';
import { Lousa } from './features/lousa/Lousa';
import { PostIts } from './features/postits/PostIts';
import { Tarefas } from './features/tarefas/Tarefas';
import { useDados } from './lib/dados';
import { hojeISO } from './lib/datas';
import { lerPreferencia } from './lib/preferencias';

function abaDaUrl(): Aba {
  const id = window.location.hash.replace(/^#\/?/, '');
  return ABAS.some((a) => a.id === id) ? (id as Aba) : 'hoje';
}

export function App() {
  const { salvo } = useDados();
  const [aba, setAba] = useState<Aba>(abaDaUrl);
  const [agenda, setAgenda] = useState<EstadoAgenda>(() => ({
    visao: lerPreferencia('visao-agenda', ['dia', 'semana', 'mes'] as const, 'semana'),
    data: hojeISO(),
  }));

  useEffect(() => {
    const aoMudar = () => {
      setAba(abaDaUrl());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', aoMudar);
    return () => window.removeEventListener('hashchange', aoMudar);
  }, []);

  useEffect(() => {
    const rotulo = ABAS.find((a) => a.id === aba)?.rotulo;
    document.title = `${rotulo} · Meu Planner`;
  }, [aba]);

  return (
    <div className="app">
      <Navegacao ativa={aba} />
      <main className="conteudo">
        {!salvo && (
          <p className="aviso" role="alert">
            Não foi possível salvar as últimas alterações neste aparelho. O armazenamento pode estar cheio.
          </p>
        )}
        {aba === 'hoje' && (
          <Hoje
            aoAbrirDia={(iso) => {
              setAgenda({ visao: 'dia', data: iso });
              window.location.hash = '#/agenda';
            }}
          />
        )}
        {aba === 'agenda' && <Agenda estado={agenda} aoMudar={setAgenda} />}
        {aba === 'tarefas' && <Tarefas />}
        {aba === 'lousa' && <Lousa />}
        {aba === 'postits' && <PostIts />}
      </main>
    </div>
  );
}
