/** Desenhos simples em traço, no estilo bullet journal. Decorativos (aria-hidden). */

const traco = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2.4,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

export function DesenhoXicara({ tamanho = 72 }: { tamanho?: number }) {
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 72 72" aria-hidden="true" focusable="false">
      <path {...traco} d="M14 30c-.6 12 2 22 9 27 6 4 16 4 22 0 7-5 9.5-15 9-27-13-1.5-27-1.4-40 0z" />
      <path {...traco} d="M54 34c6-1.5 10 1.5 9.5 6-.6 5.5-6 8-11 7.5" />
      <path {...traco} d="M10 62c16 2.5 36 2.6 52 .2" />
      <path {...traco} d="M26 22c-3-4 3-6 0-11M36 22c-3-4 3-6 0-11M46 22c-3-4 3-6 0-11" />
    </svg>
  );
}

export function DesenhoLapis({ tamanho = 72 }: { tamanho?: number }) {
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 72 72" aria-hidden="true" focusable="false">
      <path {...traco} d="M14 58l4-14 33-33c3-3 7-3 10 0s3 7 0 10L28 54z" />
      <path {...traco} d="M18 44l10 10M46 16l10 10" />
      <path {...traco} d="M14 58l9-2.5" />
      <path {...traco} d="M34 63c8-1 18-1.2 26 0" strokeDasharray="1 6" />
    </svg>
  );
}

export function DesenhoLista({ tamanho = 72 }: { tamanho?: number }) {
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 72 72" aria-hidden="true" focusable="false">
      <path {...traco} d="M15 10c14-1 28-1.2 43 0 1 17 1 35 0 52-15 1-29 1.2-43 0-1-17-1-35 0-52z" />
      <path {...traco} d="M22 24l3 3 6-7M36 24h15M22 38l3 3 6-7M36 38h13M24 50h.1M36 51h11" />
    </svg>
  );
}

export function DesenhoNotas({ tamanho = 72 }: { tamanho?: number }) {
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 72 72" aria-hidden="true" focusable="false">
      <path {...traco} d="M10 22l30-6 5 30-30 6z" />
      <path {...traco} d="M30 26l30 2-2 32-30-2z" />
      <path {...traco} d="M37 38l15 1M36.5 46l11 .8" />
      <path {...traco} d="M40 22l10 .7" strokeWidth={6} opacity={0.35} />
    </svg>
  );
}

/** Círculo desenhado à mão em volta de um conteúdo (ex.: o dia de hoje). */
export function CirculoMao({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 48 48" aria-hidden="true" focusable="false" preserveAspectRatio="none">
      <path
        d="M27 5.5C15 4 5.5 12 5 23.5S13 43.5 25 43s19-9 18-20.5C42 11 33 4.8 21 6.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Título de página com um rabisco desenhado à mão por baixo. */
export function TituloPagina({ children, id }: { children: string; id?: string }) {
  return (
    <h1 className="pagina__titulo" id={id}>
      <span className="titulo-mao">{children}</span>
    </h1>
  );
}
