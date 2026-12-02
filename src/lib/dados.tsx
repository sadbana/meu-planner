import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { carregar, salvar } from './armazenamento';
import type { Armazenamento } from './armazenamento';
import { novoId } from './id';
import type { BlocoLousa, Compromisso, DadosApp, PostIt, Tarefa } from './tipos';

export type NovoCompromisso = Omit<Compromisso, 'id' | 'criadoEm' | 'atualizadoEm'>;
export type NovaTarefa = Pick<Tarefa, 'titulo' | 'prioridade' | 'data'>;
export type NovoPostIt = Pick<PostIt, 'texto' | 'cor' | 'x' | 'y'> & Partial<Pick<PostIt, 'fixado'>>;

interface ContextoDados {
  dados: DadosApp;
  /** false quando a última gravação falhou (ex.: armazenamento cheio). */
  salvo: boolean;
  substituirTudo: (dados: DadosApp) => void;

  criarCompromisso: (c: NovoCompromisso) => Compromisso;
  editarCompromisso: (id: string, alteracoes: Partial<NovoCompromisso>) => void;
  excluirCompromisso: (id: string) => void;

  criarTarefa: (t: NovaTarefa) => Tarefa;
  editarTarefa: (id: string, alteracoes: Partial<NovaTarefa>) => void;
  alternarTarefa: (id: string) => void;
  excluirTarefa: (id: string) => void;
  excluirConcluidas: () => void;

  criarBloco: () => BlocoLousa;
  editarBloco: (id: string, alteracoes: Partial<Pick<BlocoLousa, 'titulo' | 'conteudo'>>) => void;
  excluirBloco: (id: string) => void;
  reordenarBlocos: (idsEmOrdem: string[]) => void;

  criarPostIt: (p: NovoPostIt) => PostIt;
  editarPostIt: (id: string, alteracoes: Partial<Pick<PostIt, 'texto' | 'cor' | 'fixado'>>) => void;
  moverPostIt: (id: string, x: number, y: number) => void;
  trazerParaFrente: (id: string) => void;
  excluirPostIt: (id: string) => void;
}

const Contexto = createContext<ContextoDados | null>(null);

function armazenamentoPadrao(): Armazenamento {
  try {
    const ls = window.localStorage;
    ls.getItem('planner:teste');
    return ls;
  } catch {
    const memoria = new Map<string, string>();
    return { getItem: (k) => memoria.get(k) ?? null, setItem: (k, v) => void memoria.set(k, v) };
  }
}

const maiorZ = (lista: PostIt[]) => lista.reduce((m, p) => Math.max(m, p.z), 0);

export function ProvedorDados({
  children,
  armazenamento,
}: {
  children: ReactNode;
  armazenamento?: Armazenamento;
}) {
  const arm = useRef(armazenamento ?? armazenamentoPadrao()).current;
  const [dados, setDados] = useState<DadosApp>(() => carregar(arm));
  const [salvo, setSalvo] = useState(true);
  const primeiro = useRef(true);

  useEffect(() => {
    if (primeiro.current) {
      primeiro.current = false;
      return;
    }
    setSalvo(salvar(arm, dados));
  }, [arm, dados]);

  const acoes = useMemo(() => {
    const agora = () => Date.now();
    return {
      substituirTudo: (novos: DadosApp) => setDados(novos),

      // ---- Compromissos
      criarCompromisso: (c: NovoCompromisso) => {
        const novo: Compromisso = { ...c, id: novoId(), criadoEm: agora(), atualizadoEm: agora() };
        setDados((d) => ({ ...d, compromissos: [...d.compromissos, novo] }));
        return novo;
      },
      editarCompromisso: (id: string, alt: Partial<NovoCompromisso>) =>
        setDados((d) => ({
          ...d,
          compromissos: d.compromissos.map((c) => (c.id === id ? { ...c, ...alt, atualizadoEm: agora() } : c)),
        })),
      excluirCompromisso: (id: string) =>
        setDados((d) => ({ ...d, compromissos: d.compromissos.filter((c) => c.id !== id) })),

      // ---- Tarefas
      criarTarefa: (t: NovaTarefa) => {
        const nova: Tarefa = {
          id: novoId(),
          titulo: t.titulo,
          prioridade: t.prioridade,
          ...(t.data ? { data: t.data } : {}),
          concluida: false,
          criadoEm: agora(),
        };
        setDados((d) => ({ ...d, tarefas: [...d.tarefas, nova] }));
        return nova;
      },
      editarTarefa: (id: string, alt: Partial<NovaTarefa>) =>
        setDados((d) => ({
          ...d,
          tarefas: d.tarefas.map((t) => {
            if (t.id !== id) return t;
            const nova = { ...t, ...alt };
            if (!nova.data) delete nova.data;
            return nova;
          }),
        })),
      alternarTarefa: (id: string) =>
        setDados((d) => ({
          ...d,
          tarefas: d.tarefas.map((t) => {
            if (t.id !== id) return t;
            if (t.concluida) {
              const { concluidaEm: _, ...resto } = t;
              return { ...resto, concluida: false };
            }
            return { ...t, concluida: true, concluidaEm: agora() };
          }),
        })),
      excluirTarefa: (id: string) => setDados((d) => ({ ...d, tarefas: d.tarefas.filter((t) => t.id !== id) })),
      excluirConcluidas: () => setDados((d) => ({ ...d, tarefas: d.tarefas.filter((t) => !t.concluida) })),

      // ---- Lousa
      criarBloco: () => {
        const novo: BlocoLousa = { id: novoId(), titulo: '', conteudo: '', ordem: 0, atualizadoEm: agora() };
        setDados((d) => {
          const ordem = d.blocos.reduce((m, b) => Math.max(m, b.ordem + 1), 0);
          return { ...d, blocos: [...d.blocos, { ...novo, ordem }] };
        });
        return novo;
      },
      editarBloco: (id: string, alt: Partial<Pick<BlocoLousa, 'titulo' | 'conteudo'>>) =>
        setDados((d) => ({
          ...d,
          blocos: d.blocos.map((b) => (b.id === id ? { ...b, ...alt, atualizadoEm: agora() } : b)),
        })),
      excluirBloco: (id: string) => setDados((d) => ({ ...d, blocos: d.blocos.filter((b) => b.id !== id) })),
      reordenarBlocos: (ids: string[]) =>
        setDados((d) => {
          const posicao = new Map(ids.map((id, i) => [id, i]));
          return {
            ...d,
            blocos: d.blocos.map((b) => ({ ...b, ordem: posicao.get(b.id) ?? ids.length + b.ordem })),
          };
        }),

      // ---- Post-its
      criarPostIt: (p: NovoPostIt) => {
        const novo: PostIt = {
          id: novoId(),
          texto: p.texto,
          cor: p.cor,
          x: p.x,
          y: p.y,
          fixado: p.fixado ?? false,
          z: 0,
          atualizadoEm: agora(),
        };
        setDados((d) => ({ ...d, postits: [...d.postits, { ...novo, z: maiorZ(d.postits) + 1 }] }));
        return novo;
      },
      editarPostIt: (id: string, alt: Partial<Pick<PostIt, 'texto' | 'cor' | 'fixado'>>) =>
        setDados((d) => ({
          ...d,
          postits: d.postits.map((p) => (p.id === id ? { ...p, ...alt, atualizadoEm: agora() } : p)),
        })),
      moverPostIt: (id: string, x: number, y: number) =>
        setDados((d) => ({
          ...d,
          postits: d.postits.map((p) => (p.id === id ? { ...p, x, y, atualizadoEm: agora() } : p)),
        })),
      trazerParaFrente: (id: string) =>
        setDados((d) => {
          const z = maiorZ(d.postits);
          const alvo = d.postits.find((p) => p.id === id);
          if (!alvo || (alvo.z === z && d.postits.filter((p) => p.z === z).length === 1)) return d;
          return { ...d, postits: d.postits.map((p) => (p.id === id ? { ...p, z: z + 1 } : p)) };
        }),
      excluirPostIt: (id: string) => setDados((d) => ({ ...d, postits: d.postits.filter((p) => p.id !== id) })),
    };
  }, []);

  const valor = useMemo<ContextoDados>(() => ({ dados, salvo, ...acoes }), [dados, salvo, acoes]);
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useDados(): ContextoDados {
  const ctx = useContext(Contexto);
  if (!ctx) throw new Error('useDados precisa estar dentro de <ProvedorDados>.');
  return ctx;
}

