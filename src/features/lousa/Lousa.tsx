import { useEffect, useMemo, useRef, useState } from 'react';
import type { TextareaHTMLAttributes } from 'react';
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import type { DragEndEvent } from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
  sortableKeyboardCoordinates,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Confirmar } from '../../components/Modal';
import { DesenhoLapis, TituloPagina } from '../../components/Rabiscos';
import { IconeArrastar, IconeLixeira, IconeMais } from '../../components/Icones';
import { useDados } from '../../lib/dados';
import type { BlocoLousa } from '../../lib/tipos';

function TextoAutoAjustavel(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [props.value]);
  return <textarea ref={ref} rows={3} {...props} />;
}

function Bloco({
  bloco,
  focarAoMontar,
  aoExcluir,
}: {
  bloco: BlocoLousa;
  focarAoMontar: boolean;
  aoExcluir: (b: BlocoLousa) => void;
}) {
  const { editarBloco } = useDados();
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } =
    useSortable({ id: bloco.id, attributes: { roleDescription: "bloco arrastável" } });
  const titulo = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (focarAoMontar) titulo.current?.focus();
  }, [focarAoMontar]);

  return (
    <article
      ref={setNodeRef}
      className={`bloco${isDragging ? ' bloco--arrastando' : ''}`}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      aria-label={bloco.titulo || 'Bloco sem título'}
    >
      <span className="fita fita--bloco" aria-hidden="true" />
      <header className="bloco__topo">
        <button
          ref={setActivatorNodeRef}
          type="button"
          className="botao-icone bloco__alca"
          aria-label={`Mover bloco “${bloco.titulo || 'sem título'}”`}
          {...attributes}
          {...listeners}
        >
          <IconeArrastar />
        </button>
        <input
          ref={titulo}
          className="bloco__titulo"
          type="text"
          value={bloco.titulo}
          onChange={(e) => editarBloco(bloco.id, { titulo: e.target.value })}
          placeholder="Título"
          aria-label="Título do bloco"
          maxLength={120}
        />
        <button
          type="button"
          className="botao-icone botao-icone--suave"
          onClick={() => aoExcluir(bloco)}
          aria-label={`Excluir bloco “${bloco.titulo || 'sem título'}”`}
        >
          <IconeLixeira tamanho={20} />
        </button>
      </header>
      <TextoAutoAjustavel
        className="bloco__conteudo"
        value={bloco.conteudo}
        onChange={(e) => editarBloco(bloco.id, { conteudo: e.target.value })}
        placeholder="Escreva aqui…"
        aria-label={`Anotações de “${bloco.titulo || 'sem título'}”`}
      />
    </article>
  );
}

export function Lousa() {
  const { dados, criarBloco, excluirBloco, reordenarBlocos } = useDados();
  const [excluindo, setExcluindo] = useState<BlocoLousa | null>(null);
  const [recemCriado, setRecemCriado] = useState<string | null>(null);
  const blocos = useMemo(() => [...dados.blocos].sort((a, b) => a.ordem - b.ordem), [dados.blocos]);

  const sensores = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const aoSoltar = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    const ids = blocos.map((b) => b.id);
    reordenarBlocos(arrayMove(ids, ids.indexOf(String(active.id)), ids.indexOf(String(over.id))));
  };

  const novo = () => {
    const b = criarBloco();
    setRecemCriado(b.id);
    requestAnimationFrame(() =>
      document.getElementById(`bloco-${b.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }),
    );
  };

  const nomeBloco = (id: string | number) => {
    const b = blocos.find((x) => x.id === id);
    return `“${b?.titulo || 'sem título'}”`;
  };

  return (
    <div className="pagina">
      <header className="pagina__topo">
        <TituloPagina>Lousa</TituloPagina>
        {blocos.length > 1 && <p className="pagina__dica">Arraste pela alça ⠿ para reorganizar.</p>}
      </header>

      {blocos.length === 0 ? (
        <div className="estado-vazio">
          <DesenhoLapis tamanho={64} />
          <p>Sua lousa está vazia. Crie um bloco para ideias, listas ou anotações longas.</p>
          <button type="button" className="botao botao--primario" onClick={novo}>
            <IconeMais tamanho={20} /> Novo bloco
          </button>
        </div>
      ) : (
        <DndContext
          sensors={sensores}
          collisionDetection={closestCenter}
          onDragEnd={aoSoltar}
          accessibility={{
            screenReaderInstructions: {
              draggable:
                'Para mover, pressione espaço ou Enter, use as setas para escolher a posição e pressione espaço ou Enter de novo. Esc cancela.',
            },
            announcements: {
              onDragStart: ({ active }) => `Bloco ${nomeBloco(active.id)} selecionado.`,
              onDragOver: ({ active, over }) =>
                over ? `Bloco ${nomeBloco(active.id)} sobre ${nomeBloco(over.id)}.` : '',
              onDragEnd: ({ active, over }) =>
                over ? `Bloco ${nomeBloco(active.id)} movido.` : 'Movimento cancelado.',
              onDragCancel: () => 'Movimento cancelado.',
            },
          }}
        >
          <SortableContext items={blocos.map((b) => b.id)} strategy={rectSortingStrategy}>
            <div className="lousa">
              {blocos.map((b) => (
                <div key={b.id} id={`bloco-${b.id}`} className="lousa__item">
                  <Bloco bloco={b} focarAoMontar={b.id === recemCriado} aoExcluir={setExcluindo} />
                </div>
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}

      {blocos.length > 0 && (
        <button type="button" className="botao-flutuante" onClick={novo} aria-label="Novo bloco">
          <IconeMais tamanho={28} />
        </button>
      )}

      {excluindo && (
        <Confirmar
          titulo="Excluir bloco?"
          mensagem={
            <>
              O bloco “{excluindo.titulo || 'sem título'}” e todo o seu conteúdo serão apagados.
            </>
          }
          aoCancelar={() => setExcluindo(null)}
          aoConfirmar={() => {
            excluirBloco(excluindo.id);
            setExcluindo(null);
          }}
        />
      )}
    </div>
  );
}
