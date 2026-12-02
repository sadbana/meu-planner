import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import { IconeAlfinete, IconeMais } from '../../components/Icones';
import { DesenhoNotas, TituloPagina } from '../../components/Rabiscos';
import { useDados } from '../../lib/dados';
import {
  ALTURA_POSTIT,
  alturaQuadro,
  corDoPostIt,
  larguraPostIt,
  limitarPosicao,
  posicaoNaTela,
  proximaPosicao,
  pxParaPct,
  inclinacao,
} from '../../lib/postits';
import type { PostIt } from '../../lib/tipos';
import { FormPostIt } from './FormPostIt';

interface Arraste {
  id: string;
  inicioX: number;
  inicioY: number;
  origemX: number;
  origemY: number;
  x: number;
  y: number;
  moveu: boolean;
}

const LIMIAR_ARRASTE = 6;

export function PostIts() {
  const { dados, criarPostIt, editarPostIt, moverPostIt, trazerParaFrente, excluirPostIt } = useDados();
  const quadro = useRef<HTMLDivElement>(null);
  const [largura, setLargura] = useState(0);
  const [arraste, setArrasteEstado] = useState<Arraste | null>(null);
  // Espelho em ref: eventos de ponteiro seguidos podem chegar antes de o React re-renderizar.
  const arrasteRef = useRef<Arraste | null>(null);
  const setArraste = (a: Arraste | null) => {
    arrasteRef.current = a;
    setArrasteEstado(a);
  };
  const [editando, setEditando] = useState<PostIt | 'novo' | null>(null);

  useLayoutEffect(() => {
    const el = quadro.current;
    if (!el) return;
    setLargura(el.clientWidth);
    const ro = new ResizeObserver(() => setLargura(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const larguraNota = larguraPostIt(largura || 360);
  const altura = alturaQuadro(dados.postits, Math.max(420, window.innerHeight - 220));

  // Se o post-it em edição for removido por outro caminho, fecha o editor.
  useEffect(() => {
    if (editando && editando !== 'novo' && !dados.postits.some((p) => p.id === editando.id)) setEditando(null);
  }, [dados.postits, editando]);

  const aoPressionar = (e: PointerEvent<HTMLButtonElement>, p: PostIt) => {
    if (e.button !== 0) return;
    const pos = posicaoNaTela(p, largura, larguraNota);
    e.currentTarget.setPointerCapture(e.pointerId);
    setArraste({
      id: p.id,
      inicioX: e.clientX,
      inicioY: e.clientY,
      origemX: pos.xPx,
      origemY: pos.yPx,
      x: pos.xPx,
      y: pos.yPx,
      moveu: false,
    });
  };

  const aoMover = (e: PointerEvent<HTMLButtonElement>) => {
    const arraste = arrasteRef.current;
    if (!arraste) return;
    const dx = e.clientX - arraste.inicioX;
    const dy = e.clientY - arraste.inicioY;
    const moveu = arraste.moveu || Math.hypot(dx, dy) > LIMIAR_ARRASTE;
    if (moveu && !arraste.moveu) trazerParaFrente(arraste.id);
    const lim = limitarPosicao(arraste.origemX + dx, arraste.origemY + dy, largura, larguraNota);
    setArraste({ ...arraste, x: lim.xPx, y: lim.yPx, moveu });
  };

  const aoSoltar = (p: PostIt) => {
    const arraste = arrasteRef.current;
    if (!arraste || arraste.id !== p.id) return;
    if (arraste.moveu) moverPostIt(p.id, pxParaPct(arraste.x, largura), arraste.y);
    else setEditando(p);
    setArraste(null);
  };

  const aoTeclar = (e: KeyboardEvent<HTMLButtonElement>, p: PostIt) => {
    const passo = e.shiftKey ? 48 : 12;
    const deltas: Record<string, [number, number]> = {
      ArrowLeft: [-passo, 0],
      ArrowRight: [passo, 0],
      ArrowUp: [0, -passo],
      ArrowDown: [0, passo],
    };
    const d = deltas[e.key];
    if (!d) return;
    e.preventDefault();
    const pos = posicaoNaTela(p, largura, larguraNota);
    const lim = limitarPosicao(pos.xPx + d[0], pos.yPx + d[1], largura, larguraNota);
    moverPostIt(p.id, pxParaPct(lim.xPx, largura), lim.yPx);
  };

  return (
    <div className="pagina">
      <header className="pagina__topo">
        <TituloPagina>Post-its</TituloPagina>
        {dados.postits.length > 0 && <p className="pagina__dica">Arraste para mover. Toque para editar.</p>}
      </header>

      <div ref={quadro} className="quadro" style={{ height: altura }}>
        {dados.postits.length === 0 && (
          <div className="estado-vazio quadro__vazio">
            <DesenhoNotas tamanho={64} />
            <p>Nenhum post-it ainda. Crie notas rápidas e espalhe pelo quadro.</p>
            <button type="button" className="botao botao--primario" onClick={() => setEditando('novo')}>
              <IconeMais tamanho={20} /> Novo post-it
            </button>
          </div>
        )}
        {largura > 0 &&
          dados.postits.map((p) => {
            const emArraste = arraste?.id === p.id ? arraste : null;
            const pos = emArraste ? { xPx: emArraste.x, yPx: emArraste.y } : posicaoNaTela(p, largura, larguraNota);
            return (
              <button
                key={p.id}
                type="button"
                className={`postit${emArraste?.moveu ? ' postit--arrastando' : ''}`}
                style={{
                  left: pos.xPx,
                  top: pos.yPx,
                  width: larguraNota,
                  minHeight: ALTURA_POSTIT,
                  zIndex: emArraste?.moveu ? 999 : p.z,
                  background: corDoPostIt(p.cor),
                  rotate: emArraste?.moveu ? '0deg' : `${inclinacao(p.id)}deg`,
                }}
                onPointerDown={(e) => aoPressionar(e, p)}
                onPointerMove={aoMover}
                onPointerUp={() => aoSoltar(p)}
                onPointerCancel={() => setArraste(null)}
                onLostPointerCapture={() => aoSoltar(p)}
                onKeyDown={(e) => aoTeclar(e, p)}
                onClick={(e) => {
                  // Ativação por teclado (Enter/Espaço) chega como clique com detail 0.
                  if (e.detail === 0) setEditando(p);
                }}
                aria-label={`Post-it: ${p.texto}${p.fixado ? ' (fixado na página Hoje)' : ''}. Enter para editar, setas para mover.`}
              >
                <span className="fita fita--postit" aria-hidden="true" />
                {p.fixado && (
                  <span className="postit__alfinete" aria-hidden="true" title="Fixado na página Hoje">
                    <IconeAlfinete tamanho={18} />
                  </span>
                )}
                <span className="postit__texto">{p.texto}</span>
              </button>
            );
          })}
      </div>

      {dados.postits.length > 0 && (
        <button type="button" className="botao-flutuante" onClick={() => setEditando('novo')} aria-label="Novo post-it">
          <IconeMais tamanho={28} />
        </button>
      )}

      {editando === 'novo' && (
        <FormPostIt
          aoFechar={() => setEditando(null)}
          aoSalvar={(v) => {
            const pos = proximaPosicao(dados.postits, largura, larguraNota);
            criarPostIt({ ...v, x: pxParaPct(pos.xPx, largura), y: pos.yPx });
            requestAnimationFrame(() => {
              const topo = (quadro.current?.getBoundingClientRect().top ?? 0) + window.scrollY + pos.yPx - 120;
              window.scrollTo({ top: Math.max(0, topo), behavior: 'smooth' });
            });
          }}
        />
      )}
      {editando && editando !== 'novo' && (
        <FormPostIt
          key={editando.id}
          postit={editando}
          aoFechar={() => setEditando(null)}
          aoSalvar={(v) => editarPostIt(editando.id, v)}
          aoExcluir={() => excluirPostIt(editando.id)}
        />
      )}
    </div>
  );
}
