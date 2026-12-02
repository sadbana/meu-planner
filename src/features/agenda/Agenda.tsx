import { useMemo, useState } from 'react';
import { IconeAnterior, IconeMais, IconeProximo } from '../../components/Icones';
import { TituloPagina } from '../../components/Rabiscos';
import { agruparPorDia, deISO, navegar, paraISO, tituloPeriodo } from '../../lib/datas';
import type { Visao } from '../../lib/datas';
import { useDados } from '../../lib/dados';
import type { Compromisso, DataISO, Horario } from '../../lib/tipos';
import { useAgora } from '../../hooks/useAgora';
import { gravarPreferencia } from '../../lib/preferencias';
import { FormCompromisso } from './FormCompromisso';
import { VisaoDia } from './VisaoDia';
import { VisaoMes } from './VisaoMes';
import { VisaoSemana } from './VisaoSemana';

export interface EstadoAgenda {
  visao: Visao;
  data: DataISO;
}

type Formulario =
  | { tipo: 'novo'; data: DataISO; inicio?: Horario; fim?: Horario }
  | { tipo: 'editar'; compromisso: Compromisso }
  | null;

const VISOES: { id: Visao; rotulo: string }[] = [
  { id: 'dia', rotulo: 'Dia' },
  { id: 'semana', rotulo: 'Semana' },
  { id: 'mes', rotulo: 'Mês' },
];

export function Agenda({ estado, aoMudar }: { estado: EstadoAgenda; aoMudar: (e: EstadoAgenda) => void }) {
  const { dados } = useDados();
  const agora = useAgora();
  const hoje = paraISO(agora);
  const [form, setForm] = useState<Formulario>(null);
  const data = deISO(estado.data);
  const porDia = useMemo(() => agruparPorDia(dados.compromissos), [dados.compromissos]);

  const mudarVisao = (visao: Visao) => {
    gravarPreferencia('visao-agenda', visao);
    aoMudar({ ...estado, visao });
  };
  const irPara = (iso: DataISO, visao: Visao = estado.visao) => aoMudar({ visao, data: iso });
  const abrir = (compromisso: Compromisso) => setForm({ tipo: 'editar', compromisso });

  const rotuloAnterior = { dia: 'Dia anterior', semana: 'Semana anterior', mes: 'Mês anterior' }[estado.visao];
  const rotuloProximo = { dia: 'Próximo dia', semana: 'Próxima semana', mes: 'Próximo mês' }[estado.visao];

  return (
    <div className="pagina pagina--agenda">
      <header className="pagina__topo">
        <TituloPagina>Agenda</TituloPagina>
        <div className="seletor" role="tablist" aria-label="Visão da agenda">
          {VISOES.map((v) => (
            <button
              key={v.id}
              type="button"
              role="tab"
              aria-selected={estado.visao === v.id}
              className="seletor__opcao"
              onClick={() => mudarVisao(v.id)}
            >
              {v.rotulo}
            </button>
          ))}
        </div>
      </header>

      <div className="navegacao-periodo">
        <button
          type="button"
          className="botao-icone"
          onClick={() => irPara(paraISO(navegar(data, estado.visao, -1)))}
          aria-label={rotuloAnterior}
        >
          <IconeAnterior />
        </button>
        <h2 className="navegacao-periodo__titulo" aria-live="polite">
          {tituloPeriodo(data, estado.visao)}
        </h2>
        <button
          type="button"
          className="botao-icone"
          onClick={() => irPara(paraISO(navegar(data, estado.visao, 1)))}
          aria-label={rotuloProximo}
        >
          <IconeProximo />
        </button>
        <button
          type="button"
          className="botao botao--secundario botao--pequeno"
          onClick={() => irPara(hoje)}
          disabled={estado.data === hoje}
        >
          Hoje
        </button>
      </div>

      {estado.visao === 'dia' && (
        <VisaoDia
          iso={estado.data}
          compromissos={porDia.get(estado.data) ?? []}
          ehHoje={estado.data === hoje}
          agora={agora}
          aoAbrir={abrir}
          aoCriarEm={(inicio, fim) => setForm({ tipo: 'novo', data: estado.data, inicio, fim })}
        />
      )}
      {estado.visao === 'semana' && (
        <VisaoSemana
          data={data}
          hoje={hoje}
          porDia={porDia}
          aoAbrir={abrir}
          aoVerDia={(iso) => irPara(iso, 'dia')}
          aoCriarNoDia={(iso) => setForm({ tipo: 'novo', data: iso })}
        />
      )}
      {estado.visao === 'mes' && (
        <VisaoMes
          data={data}
          selecionado={estado.data}
          hoje={hoje}
          porDia={porDia}
          aoSelecionar={(iso) => irPara(iso)}
          aoAbrir={abrir}
          aoVerDia={(iso) => irPara(iso, 'dia')}
        />
      )}

      <button
        type="button"
        className="botao-flutuante"
        onClick={() => setForm({ tipo: 'novo', data: estado.data })}
        aria-label="Novo compromisso"
      >
        <IconeMais tamanho={28} />
      </button>

      {form?.tipo === 'novo' && (
        <FormCompromisso
          key="novo"
          dataInicial={form.data}
          inicioInicial={form.inicio}
          fimInicial={form.fim}
          aoFechar={() => setForm(null)}
        />
      )}
      {form?.tipo === 'editar' && (
        <FormCompromisso
          key={form.compromisso.id}
          compromisso={form.compromisso}
          dataInicial={form.compromisso.data}
          aoFechar={() => setForm(null)}
        />
      )}
    </div>
  );
}
