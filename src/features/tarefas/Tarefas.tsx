import { useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Confirmar } from '../../components/Modal';
import { DesenhoLista, TituloPagina } from '../../components/Rabiscos';
import { useAgora } from '../../hooks/useAgora';
import { paraISO } from '../../lib/datas';
import { useDados } from '../../lib/dados';
import { gravarPreferencia, lerPreferencia } from '../../lib/preferencias';
import { filtrarTarefas } from '../../lib/tarefas';
import type { FiltroTarefas } from '../../lib/tarefas';
import type { Prioridade, Tarefa } from '../../lib/tipos';
import { FormTarefa } from './FormTarefa';
import { ItemTarefa } from './ItemTarefa';
import { SeletorPrioridade } from './SeletorPrioridade';

const FILTROS: { id: FiltroTarefas; rotulo: string }[] = [
  { id: 'pendentes', rotulo: 'Pendentes' },
  { id: 'concluidas', rotulo: 'Concluídas' },
  { id: 'todas', rotulo: 'Todas' },
];

export function Tarefas() {
  const { dados, criarTarefa, alternarTarefa, excluirConcluidas } = useDados();
  const hoje = paraISO(useAgora());
  const [filtro, setFiltro] = useState<FiltroTarefas>(() =>
    lerPreferencia('filtro-tarefas', ['pendentes', 'concluidas', 'todas'] as const, 'pendentes'),
  );
  const [titulo, setTitulo] = useState('');
  const [prioridade, setPrioridade] = useState<Prioridade>('media');
  const [data, setData] = useState('');
  const [editando, setEditando] = useState<Tarefa | null>(null);
  const [limpando, setLimpando] = useState(false);
  const campo = useRef<HTMLInputElement>(null);

  const lista = useMemo(() => filtrarTarefas(dados.tarefas, filtro), [dados.tarefas, filtro]);
  const contagem = {
    pendentes: dados.tarefas.filter((t) => !t.concluida).length,
    concluidas: dados.tarefas.filter((t) => t.concluida).length,
    todas: dados.tarefas.length,
  };

  const adicionar = (e: FormEvent) => {
    e.preventDefault();
    if (!titulo.trim()) {
      campo.current?.focus();
      return;
    }
    criarTarefa({ titulo: titulo.trim(), prioridade, data: data || undefined });
    setTitulo('');
    setData('');
    setPrioridade('media');
    if (filtro === 'concluidas') mudarFiltro('pendentes');
    campo.current?.focus();
  };

  const mudarFiltro = (f: FiltroTarefas) => {
    setFiltro(f);
    gravarPreferencia('filtro-tarefas', f);
  };

  const vazio = {
    pendentes: contagem.todas === 0 ? 'Nenhuma tarefa ainda. Escreva a primeira acima.' : 'Tudo feito! Nenhuma tarefa pendente.',
    concluidas: 'Nenhuma tarefa concluída ainda.',
    todas: 'Nenhuma tarefa ainda. Escreva a primeira acima.',
  }[filtro];

  return (
    <div className="pagina">
      <header className="pagina__topo">
        <TituloPagina>Tarefas</TituloPagina>
      </header>

      <form className="nova-tarefa" onSubmit={adicionar}>
        <div className="nova-tarefa__linha">
          <label className="visualmente-oculto" htmlFor="nova-tarefa">
            Nova tarefa
          </label>
          <input
            ref={campo}
            id="nova-tarefa"
            className="nova-tarefa__campo"
            type="text"
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            placeholder="O que precisa ser feito?"
            maxLength={200}
            enterKeyHint="done"
            autoComplete="off"
          />
          <button type="submit" className="botao botao--primario">
            Adicionar
          </button>
        </div>
        <div className="nova-tarefa__opcoes">
          <SeletorPrioridade valor={prioridade} aoMudar={setPrioridade} nome="prioridade-nova" />
          <label className="nova-tarefa__data">
            <span className="nova-tarefa__rotulo">Data</span>
            <input type="date" value={data} onChange={(e) => setData(e.target.value)} aria-label="Data (opcional)" />
          </label>
        </div>
      </form>

      <div className="barra-filtros">
        <div className="seletor" role="tablist" aria-label="Filtrar tarefas">
          {FILTROS.map((f) => (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={filtro === f.id}
              className="seletor__opcao"
              onClick={() => mudarFiltro(f.id)}
            >
              {f.rotulo} <span className="seletor__contagem">{contagem[f.id]}</span>
            </button>
          ))}
        </div>
        {filtro === 'concluidas' && contagem.concluidas > 0 && (
          <button type="button" className="botao botao--fantasma botao--pequeno" onClick={() => setLimpando(true)}>
            Limpar concluídas
          </button>
        )}
      </div>

      {lista.length === 0 ? (
        <div className="vazio-desenhado">
          <DesenhoLista tamanho={64} />
          <p>{vazio}</p>
        </div>
      ) : (
        <ul className="lista-tarefas">
          {lista.map((t) => (
            <ItemTarefa key={t.id} tarefa={t} hoje={hoje} aoAlternar={alternarTarefa} aoAbrir={setEditando} />
          ))}
        </ul>
      )}

      {editando && <FormTarefa key={editando.id} tarefa={editando} aoFechar={() => setEditando(null)} />}
      {limpando && (
        <Confirmar
          titulo="Limpar concluídas?"
          mensagem={`${contagem.concluidas} tarefa${contagem.concluidas > 1 ? 's concluídas serão excluídas' : ' concluída será excluída'}.`}
          textoConfirmar="Limpar"
          aoCancelar={() => setLimpando(false)}
          aoConfirmar={() => {
            excluirConcluidas();
            setLimpando(false);
          }}
        />
      )}
    </div>
  );
}
