import { useMemo, useState } from 'react';
import { IconeAjustes, IconeAlfinete, IconeMais } from '../../components/Icones';
import { useAgora } from '../../hooks/useAgora';
import { compromissosDoDia, formatar, minutosDoDia, paraISO } from '../../lib/datas';
import { useDados } from '../../lib/dados';
import { corDoPostIt } from '../../lib/postits';
import { tarefasDoDia } from '../../lib/tarefas';
import type { Compromisso, PostIt, Tarefa } from '../../lib/tipos';
import { Ajustes } from '../ajustes/Ajustes';
import { CartaoCompromisso } from '../agenda/CartaoCompromisso';
import { FormCompromisso } from '../agenda/FormCompromisso';
import { FormPostIt } from '../postits/FormPostIt';
import { FormTarefa } from '../tarefas/FormTarefa';
import { ItemTarefa } from '../tarefas/ItemTarefa';

const LIMITE_TAREFAS = 6;

function saudacao(hora: number) {
  if (hora < 5) return 'Boa noite';
  if (hora < 12) return 'Bom dia';
  if (hora < 18) return 'Boa tarde';
  return 'Boa noite';
}

type Aberto =
  | { tipo: 'compromisso'; c?: Compromisso }
  | { tipo: 'tarefa'; t: Tarefa }
  | { tipo: 'postit'; p: PostIt }
  | { tipo: 'ajustes' }
  | null;

export function Hoje() {
  const { dados, alternarTarefa, editarPostIt, excluirPostIt } = useDados();
  const agora = useAgora();
  const hoje = paraISO(agora);
  const [aberto, setAberto] = useState<Aberto>(null);

  const compromissos = useMemo(() => compromissosDoDia(dados.compromissos, hoje), [dados.compromissos, hoje]);
  const tarefas = useMemo(() => tarefasDoDia(dados.tarefas, hoje), [dados.tarefas, hoje]);
  const fixados = useMemo(
    () => dados.postits.filter((p) => p.fixado).sort((a, b) => b.atualizadoEm - a.atualizadoEm),
    [dados.postits],
  );
  const minutosAgora = agora.getHours() * 60 + agora.getMinutes();
  const proximo = compromissos.find((c) => minutosDoDia(c.fim) > minutosAgora);
  const data = formatar(agora, "EEEE, d 'de' MMMM");

  return (
    <div className="pagina pagina--hoje">
      <header className="pagina__topo hoje__topo">
        <div>
          <p className="hoje__data">{data.charAt(0).toUpperCase() + data.slice(1)}</p>
          <h1 className="pagina__titulo">{saudacao(agora.getHours())}!</h1>
        </div>
        <button
          type="button"
          className="botao-icone"
          onClick={() => setAberto({ tipo: 'ajustes' })}
          aria-label="Ajustes e backup"
        >
          <IconeAjustes />
        </button>
      </header>

      <p className="hoje__resumo">
        {compromissos.length === 0
          ? 'Nenhum compromisso hoje'
          : `${compromissos.length} compromisso${compromissos.length > 1 ? 's' : ''} hoje`}
        {' · '}
        {tarefas.length === 0
          ? 'nenhuma tarefa pendente'
          : `${tarefas.length} tarefa${tarefas.length > 1 ? 's' : ''} pendente${tarefas.length > 1 ? 's' : ''}`}
      </p>

      <div className="hoje__grade">
        <section className="cartao" aria-labelledby="h-compromissos">
          <div className="cartao__topo">
            <h2 id="h-compromissos">Compromissos de hoje</h2>
            <button
              type="button"
              className="botao botao--fantasma botao--pequeno"
              onClick={() => setAberto({ tipo: 'compromisso' })}
            >
              <IconeMais tamanho={18} /> Novo
            </button>
          </div>
          {compromissos.length === 0 ? (
            <p className="texto-vazio">Dia livre na agenda.</p>
          ) : (
            <ul className="lista-hoje">
              {compromissos.map((c) => {
                const passou = minutosDoDia(c.fim) <= minutosAgora;
                return (
                  <li key={c.id} className={passou ? 'item-passado' : undefined}>
                    {c === proximo && <span className="selo">{minutosDoDia(c.inicio) <= minutosAgora ? 'Agora' : 'Próximo'}</span>}
                    <CartaoCompromisso compromisso={c} aoAbrir={(x) => setAberto({ tipo: 'compromisso', c: x })} />
                  </li>
                );
              })}
            </ul>
          )}
          <a className="cartao__link" href="#/agenda">
            Abrir agenda
          </a>
        </section>

        <section className="cartao" aria-labelledby="h-tarefas">
          <div className="cartao__topo">
            <h2 id="h-tarefas">Tarefas pendentes</h2>
          </div>
          {tarefas.length === 0 ? (
            <p className="texto-vazio">Nada pendente. Aproveite!</p>
          ) : (
            <ul className="lista-tarefas">
              {tarefas.slice(0, LIMITE_TAREFAS).map((t) => (
                <ItemTarefa
                  key={t.id}
                  tarefa={t}
                  hoje={hoje}
                  aoAlternar={alternarTarefa}
                  aoAbrir={(x) => setAberto({ tipo: 'tarefa', t: x })}
                />
              ))}
            </ul>
          )}
          <a className="cartao__link" href="#/tarefas">
            {tarefas.length > LIMITE_TAREFAS ? `Ver todas as ${tarefas.length} tarefas` : 'Abrir tarefas'}
          </a>
        </section>
      </div>

      <section className="hoje__postits" aria-labelledby="h-postits">
        <div className="cartao__topo">
          <h2 id="h-postits">Post-its fixados</h2>
          <a className="botao botao--fantasma botao--pequeno" href="#/postits">
            Ver quadro
          </a>
        </div>
        {fixados.length === 0 ? (
          <p className="texto-vazio">
            Nenhum post-it fixado. Ao editar um post-it, ative “Fixar na página Hoje”.
          </p>
        ) : (
          <ul className="mini-postits">
            {fixados.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  className="mini-postit"
                  style={{ background: corDoPostIt(p.cor) }}
                  onClick={() => setAberto({ tipo: 'postit', p })}
                  aria-label={`Post-it: ${p.texto}. Toque para editar.`}
                >
                  <IconeAlfinete tamanho={16} className="mini-postit__alfinete" />
                  <span className="postit__texto">{p.texto}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {aberto?.tipo === 'ajustes' && <Ajustes aoFechar={() => setAberto(null)} />}
      {aberto?.tipo === 'compromisso' && (
        <FormCompromisso
          key={aberto.c?.id ?? 'novo'}
          compromisso={aberto.c}
          dataInicial={hoje}
          aoFechar={() => setAberto(null)}
        />
      )}
      {aberto?.tipo === 'tarefa' && <FormTarefa key={aberto.t.id} tarefa={aberto.t} aoFechar={() => setAberto(null)} />}
      {aberto?.tipo === 'postit' && (
        <FormPostIt
          key={aberto.p.id}
          postit={aberto.p}
          aoFechar={() => setAberto(null)}
          aoSalvar={(v) => editarPostIt(aberto.p.id, v)}
          aoExcluir={() => excluirPostIt(aberto.p.id)}
        />
      )}
    </div>
  );
}
