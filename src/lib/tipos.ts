/** Data local no formato AAAA-MM-DD. */
export type DataISO = string;
/** Horário no formato HH:mm (24h). */
export type Horario = string;

export interface Compromisso {
  id: string;
  titulo: string;
  data: DataISO;
  inicio: Horario;
  fim: Horario;
  observacao?: string;
  criadoEm: number;
  atualizadoEm: number;
}

export type Prioridade = 'baixa' | 'media' | 'alta';

export interface Tarefa {
  id: string;
  titulo: string;
  concluida: boolean;
  prioridade: Prioridade;
  data?: DataISO;
  criadoEm: number;
  concluidaEm?: number;
}

export interface BlocoLousa {
  id: string;
  titulo: string;
  conteudo: string;
  ordem: number;
  atualizadoEm: number;
}

export type CorPostIt = 'amarelo' | 'verde' | 'azul' | 'rosa' | 'lavanda' | 'creme';

export interface PostIt {
  id: string;
  texto: string;
  cor: CorPostIt;
  /** Posição horizontal em % da largura do quadro (0–100). */
  x: number;
  /** Posição vertical em px a partir do topo do quadro. */
  y: number;
  fixado: boolean;
  /** Ordem de empilhamento (maior = por cima). */
  z: number;
  atualizadoEm: number;
}

export const VERSAO_DADOS = 1;

export interface DadosApp {
  versao: number;
  compromissos: Compromisso[];
  tarefas: Tarefa[];
  blocos: BlocoLousa[];
  postits: PostIt[];
}
