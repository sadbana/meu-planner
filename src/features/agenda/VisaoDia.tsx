import { useEffect, useRef } from 'react';
import { deMinutos, distribuirEmColunas, minutosDoDia } from '../../lib/datas';
import type { Compromisso, DataISO } from '../../lib/tipos';

const ALTURA_HORA = 60; // px por hora
const HORAS = Array.from({ length: 24 }, (_, h) => h);

interface Props {
  iso: DataISO;
  compromissos: Compromisso[];
  ehHoje: boolean;
  agora: Date;
  aoAbrir: (c: Compromisso) => void;
  aoCriarEm: (inicio: string, fim: string) => void;
}

export function VisaoDia({ iso, compromissos, ehHoje, agora, aoAbrir, aoCriarEm }: Props) {
  const rolagem = useRef<HTMLDivElement>(null);
  const posicoes = distribuirEmColunas(compromissos);
  const minutosAgora = agora.getHours() * 60 + agora.getMinutes();

  // Ao trocar de dia, rola até o primeiro compromisso, a hora atual (hoje) ou 7h.
  useEffect(() => {
    const el = rolagem.current;
    if (!el) return;
    const primeiro = compromissos.length ? Math.min(...compromissos.map((c) => minutosDoDia(c.inicio))) : null;
    const alvo = primeiro ?? (ehHoje ? minutosAgora - 60 : 7 * 60);
    el.scrollTop = Math.max(0, (alvo / 60) * ALTURA_HORA - 16);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [iso]);

  return (
    <div className="dia" ref={rolagem}>
      {compromissos.length === 0 && (
        <p className="dia__vazio">Nenhum compromisso. Toque em um horário para adicionar.</p>
      )}
      <div className="dia__grade" style={{ height: 24 * ALTURA_HORA }}>
        {HORAS.map((h) => (
          <button
            key={h}
            type="button"
            className="dia__hora"
            style={{ top: h * ALTURA_HORA, height: ALTURA_HORA }}
            onClick={() => aoCriarEm(deMinutos(h * 60), deMinutos(Math.min(h * 60 + 60, 23 * 60 + 59)))}
            aria-label={`Novo compromisso às ${String(h).padStart(2, '0')}:00`}
          >
            <span className="dia__rotulo-hora">{String(h).padStart(2, '0')}:00</span>
          </button>
        ))}

        <div className="dia__eventos">
          {posicoes.map(({ compromisso: c, coluna, totalColunas }) => {
            const ini = minutosDoDia(c.inicio);
            const dur = Math.max(minutosDoDia(c.fim) - ini, 20);
            const largura = 100 / totalColunas;
            const alturaPx = (dur / 60) * ALTURA_HORA - 2;
            // Linhas de título que cabem deixando espaço para o horário.
            const linhasTitulo = Math.max(1, Math.floor((alturaPx - 26) / 19));
            return (
              <button
                key={c.id}
                type="button"
                className={`evento${dur < 45 ? ' evento--curto' : ''}`}
                style={{
                  top: (ini / 60) * ALTURA_HORA,
                  height: alturaPx,
                  left: `calc(${coluna * largura}% + 2px)`,
                  width: `calc(${largura}% - 4px)`,
                }}
                onClick={() => aoAbrir(c)}
              >
                <span className="evento__titulo" style={{ WebkitLineClamp: linhasTitulo }}>
                  {c.titulo}
                </span>
                <span className="evento__hora">
                  {c.inicio} – {c.fim}
                </span>
              </button>
            );
          })}
        </div>

        {ehHoje && (
          <div
            className="dia__agora"
            style={{ top: (minutosAgora / 60) * ALTURA_HORA }}
            role="img"
            aria-label={`Agora: ${deMinutos(minutosAgora)}`}
          />
        )}
      </div>
    </div>
  );
}
