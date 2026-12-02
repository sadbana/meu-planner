import { useMemo, useState } from 'react';
import { IconeAjustes, IconeMais } from '../../components/Icones';
import { CirculoMao, DesenhoLista, DesenhoXicara } from '../../components/Rabiscos';
import { useAgora } from '../../hooks/useAgora';
import {
  NOMES_DIAS_CURTOS,
  agruparPorDia,
  compromissosDoDia,
  diasDaSemana,
  formatar,
  minutosDoDia,
  paraISO,
} from '../../lib/datas';
import { useDados } from '../../lib/dados';
import { corDoPostIt, inclinacao } from '../../lib/postits';
import { tarefasDoDia } from '../../lib/tarefas';
import type { Compromisso, DataISO, PostIt, Tarefa } from '../../lib/tipos';
import { Ajustes } from '../ajustes/Ajustes';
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

export function Hoje({ aoAbrirDia }: { aoAbrirDia: (iso: DataISO) => void }) {
  const { dados, alternarTarefa, editarPostIt, excluirPostIt } = useDados();
  const agora = useAgora();
  const hoje = paraISO(agora);
  const [aberto, setAberto] = useState<Aberto>(null);

  const compromissos = useMemo(() => compromissosDoDia(dados.compromissos, hoje), [dados.compromissos, hoje]);
  const porDia = useMemo(() => agruparPorDia(dados.compromissos), [dados.compromissos]);
  const tarefas = useMemo(() => tarefasDoDia(dados.tarefas, hoje), [dados.tarefas, hoje]);
  const fixados = useMemo(
    () => dados.postits.filter((p) => p.fixado).sort((a, b) => b.atualizadoEm - a.atualizadoEm),
    [dados.postits],
  );
  const minutosAgora = agora.getHours() * 60 + agora.getMinutes();
  const proximo = compromissos.find((c) => minutosDoDia(c.fim) > minutosAgora);
  const semana = diasDaSemana(agora);

  return (
    <div className="pagina pagina--hoje">
      <header className="dia-cabecalho">
        <div className="dia-cabecalho__data">
          <span className="dia-cabecalho__numero">{formatar(agora, 'dd')}</span>
          <span className="dia-cabecalho__textos">
            <span className="dia-cabecalho__semana">{formatar(agora, 'EEEE')}</span>
            <span className="dia-cabecalho__mes">{formatar(agora, "MMMM 'de' yyyy")}</span>
          </span>
        </div>
        <button
          type="button"
          className="botao-icone"
          onClick={() => setAberto({ tipo: 'ajustes' })}
          aria-label="Ajustes e backup"
        >
          <IconeAjustes />
        </button>
        <h1 className="dia-cabecalho__saudacao">{saudacao(agora.getHours())}!</h1>
      </header>

      <nav className="faixa-semana" aria-label="Esta semana">
        {semana.map((d, i) => {
          const iso = paraISO(d);
          const ehHoje = iso === hoje;
          const qtd = porDia.get(iso)?.length ?? 0;
          return (
            <button
              key={iso}
              type="button"
              className={`faixa-semana__dia${ehHoje ? ' faixa-semana__dia--hoje' : ''}`}
              onClick={() => aoAbrirDia(iso)}
              aria-current={ehHoje ? 'date' : undefined}
              aria-label={`Abrir ${formatar(d, "EEEE, d 'de' MMMM")} na agenda${
                qtd ? `, ${qtd} compromisso${qtd > 1 ? 's' : ''}` : ''
              }`}
            >
              <span className="faixa-semana__nome">{NOMES_DIAS_CURTOS[i]}</span>
              <span className="faixa-semana__numero">
                {d.getDate()}
                {ehHoje && <CirculoMao className="faixa-semana__circulo" />}
              </span>
              <span className={`faixa-semana__marca${qtd ? ' faixa-semana__marca--cheia' : ''}`} aria-hidden="true" />
            </button>
          );
        })}
      </nav>

      <div className="hoje__grade">
        <section className="folha folha--fita" aria-labelledby="h-compromissos">
          <div className="folha__topo">
            <h2 id="h-compromissos" className="titulo-secao">
              Agenda de hoje
            </h2>
            <button
              type="button"
              className="botao botao--fantasma botao--pequeno"
              onClick={() => setAberto({ tipo: 'compromisso' })}
            >
              <IconeMais tamanho={18} /> Novo
            </button>
          </div>
          {compromissos.length === 0 ? (
            <div className="vazio-desenhado">
              <DesenhoXicara tamanho={64} />
              <p>Dia livre na agenda. Hora de um café?</p>
            </div>
          ) : (
            <ol className="linha-tempo">
              {compromissos.map((c) => {
                const passou = minutosDoDia(c.fim) <= minutosAgora;
                const atual = c === proximo;
                return (
                  <li
                    key={c.id}
                    className={`linha-tempo__item${passou ? ' linha-tempo__item--passado' : ''}${
                      atual ? ' linha-tempo__item--atual' : ''
                    }`}
                  >
                    <button
                      type="button"
                      className="linha-tempo__botao"
                      onClick={() => setAberto({ tipo: 'compromisso', c })}
                    >
                      <span className="linha-tempo__simbolo" aria-hidden="true">
                        {passou ? '×' : '○'}
                      </span>
                      <span className="linha-tempo__hora">{c.inicio}</span>
                      <span className="linha-tempo__texto">
                        <span className="linha-tempo__titulo">{c.titulo}</span>
                        <span className="linha-tempo__detalhe">
                          até {c.fim}
                          {c.observacao ? ` · ${c.observacao}` : ''}
                        </span>
                      </span>
                      {atual && (
                        <span className="selo">{minutosDoDia(c.inicio) <= minutosAgora ? 'agora' : 'próximo'}</span>
                      )}
                      {passou && <span className="visualmente-oculto">(já passou)</span>}
                    </button>
                  </li>
                );
              })}
            </ol>
          )}
          <a className="folha__link" href="#/agenda">
            Abrir agenda →
          </a>
        </section>

        <section className="folha folha--fita folha--fita-direita" aria-labelledby="h-tarefas">
          <div className="folha__topo">
            <h2 id="h-tarefas" className="titulo-secao">
              Para fazer
            </h2>
            {tarefas.length > 0 && <span className="folha__contagem">{tarefas.length} pendente{tarefas.length > 1 ? 's' : ''}</span>}
          </div>
          {tarefas.length === 0 ? (
            <div className="vazio-desenhado">
              <DesenhoLista tamanho={64} />
              <p>Nada pendente. Aproveite!</p>
            </div>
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
          <a className="folha__link" href="#/tarefas">
            {tarefas.length > LIMITE_TAREFAS ? `Ver todas as ${tarefas.length} tarefas →` : 'Abrir tarefas →'}
          </a>
        </section>
      </div>

      <section className="hoje__postits" aria-labelledby="h-postits">
        <div className="folha__topo">
          <h2 id="h-postits" className="titulo-secao">
            Lembretes fixados
          </h2>
          <a className="botao botao--fantasma botao--pequeno" href="#/postits">
            Ver quadro →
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
                  style={{ background: corDoPostIt(p.cor), rotate: `${inclinacao(p.id)}deg` }}
                  onClick={() => setAberto({ tipo: 'postit', p })}
                  aria-label={`Post-it: ${p.texto}. Toque para editar.`}
                >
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
