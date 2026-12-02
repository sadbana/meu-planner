import { NOMES_DIAS_CURTOS, diasDaSemana, formatar, paraISO } from '../../lib/datas';
import type { Compromisso, DataISO } from '../../lib/tipos';
import { IconeMais } from '../../components/Icones';
import { CartaoCompromisso } from './CartaoCompromisso';

interface Props {
  data: Date;
  hoje: DataISO;
  porDia: Map<DataISO, Compromisso[]>;
  aoAbrir: (c: Compromisso) => void;
  aoVerDia: (iso: DataISO) => void;
  aoCriarNoDia: (iso: DataISO) => void;
}

export function VisaoSemana({ data, hoje, porDia, aoAbrir, aoVerDia, aoCriarNoDia }: Props) {
  return (
    <ol className="semana">
      {diasDaSemana(data).map((d, i) => {
        const iso = paraISO(d);
        const lista = porDia.get(iso) ?? [];
        const ehHoje = iso === hoje;
        return (
          <li key={iso} className={`semana__dia${ehHoje ? ' semana__dia--hoje' : ''}${lista.length === 0 ? ' semana__dia--livre' : ''}`}>
            <div className="semana__cabecalho">
              <button
                type="button"
                className="semana__data"
                onClick={() => aoVerDia(iso)}
                aria-label={`Ver ${formatar(d, "EEEE, d 'de' MMMM")}${ehHoje ? ' (hoje)' : ''}`}
                aria-current={ehHoje ? 'date' : undefined}
              >
                <span className="semana__nome">{NOMES_DIAS_CURTOS[i]}</span>
                <span className="semana__numero">{d.getDate()}</span>
              </button>
              <div className="semana__lista">
                {lista.length === 0 ? (
                  <span className="semana__vazio">livre</span>
                ) : (
                  lista.map((c) => <CartaoCompromisso key={c.id} compromisso={c} aoAbrir={aoAbrir} compacto />)
                )}
              </div>
              <button
                type="button"
                className="botao-icone botao-icone--suave"
                onClick={() => aoCriarNoDia(iso)}
                aria-label={`Novo compromisso em ${formatar(d, "d 'de' MMMM")}`}
              >
                <IconeMais tamanho={20} />
              </button>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
