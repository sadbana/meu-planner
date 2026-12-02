import { NOMES_DIAS_CURTOS, deISO, formatar, gradeDoMes } from '../../lib/datas';
import type { Compromisso, DataISO } from '../../lib/tipos';
import { CartaoCompromisso } from './CartaoCompromisso';
import { CirculoMao } from '../../components/Rabiscos';

interface Props {
  data: Date;
  selecionado: DataISO;
  hoje: DataISO;
  porDia: Map<DataISO, Compromisso[]>;
  aoSelecionar: (iso: DataISO) => void;
  aoAbrir: (c: Compromisso) => void;
  aoVerDia: (iso: DataISO) => void;
}

export function VisaoMes({ data, selecionado, hoje, porDia, aoSelecionar, aoAbrir, aoVerDia }: Props) {
  const grade = gradeDoMes(data);
  const doSelecionado = porDia.get(selecionado) ?? [];

  return (
    <div className="mes">
      <div className="mes__grade" role="grid" aria-label={formatar(data, "MMMM 'de' yyyy")}>
        <div className="mes__semana mes__semana--nomes" role="row">
          {NOMES_DIAS_CURTOS.map((n) => (
            <span key={n} className="mes__nome-dia" role="columnheader">
              {n}
            </span>
          ))}
        </div>
        {grade.map((semana) => (
          <div key={semana[0].iso} className="mes__semana" role="row">
            {semana.map((dia) => {
              const lista = porDia.get(dia.iso) ?? [];
              const classes = [
                'mes__dia',
                !dia.doMes && 'mes__dia--fora',
                dia.iso === hoje && 'mes__dia--hoje',
                dia.iso === selecionado && 'mes__dia--selecionado',
              ]
                .filter(Boolean)
                .join(' ');
              return (
                <button
                  key={dia.iso}
                  type="button"
                  role="gridcell"
                  className={classes}
                  onClick={() => (dia.iso === selecionado ? aoVerDia(dia.iso) : aoSelecionar(dia.iso))}
                  aria-selected={dia.iso === selecionado}
                  aria-current={dia.iso === hoje ? 'date' : undefined}
                  aria-label={`${formatar(dia.data, "d 'de' MMMM")}${
                    lista.length ? `, ${lista.length} compromisso${lista.length > 1 ? 's' : ''}` : ''
                  }`}
                >
                  <span className="mes__numero">
                    {dia.data.getDate()}
                    {dia.iso === hoje && <CirculoMao className="mes__circulo" />}
                  </span>
                  {lista.length > 0 && (
                    <>
                      <span className="mes__pontos" aria-hidden="true">
                        {lista.slice(0, 3).map((c) => (
                          <span key={c.id} className="mes__ponto" />
                        ))}
                      </span>
                      <span className="mes__titulos" aria-hidden="true">
                        {lista.slice(0, 2).map((c) => (
                          <span key={c.id} className="mes__titulo-evento">
                            {c.inicio} {c.titulo}
                          </span>
                        ))}
                        {lista.length > 2 && <span className="mes__mais">+{lista.length - 2}</span>}
                      </span>
                    </>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      <section className="mes__detalhe" aria-live="polite">
        <div className="mes__detalhe-topo">
          <h3>{formatar(deISO(selecionado), "EEEE, d 'de' MMMM")}</h3>
          <button type="button" className="botao botao--fantasma botao--pequeno" onClick={() => aoVerDia(selecionado)}>
            Ver dia
          </button>
        </div>
        {doSelecionado.length === 0 ? (
          <p className="texto-vazio">Nenhum compromisso neste dia.</p>
        ) : (
          <div className="lista-compromissos">
            {doSelecionado.map((c) => (
              <CartaoCompromisso key={c.id} compromisso={c} aoAbrir={aoAbrir} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
