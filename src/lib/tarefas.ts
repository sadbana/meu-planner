import { differenceInCalendarDays } from 'date-fns';
import { deISO, formatar } from './datas';
import type { DataISO, Prioridade, Tarefa } from './tipos';

export type FiltroTarefas = 'pendentes' | 'concluidas' | 'todas';

export const PESO_PRIORIDADE: Record<Prioridade, number> = { alta: 0, media: 1, baixa: 2 };
export const NOME_PRIORIDADE: Record<Prioridade, string> = { alta: 'Alta', media: 'Média', baixa: 'Baixa' };

/**
 * Pendentes: prioridade (alta primeiro), depois data (mais cedo primeiro; sem data por último),
 * depois ordem de criação. Concluídas: as concluídas mais recentemente primeiro.
 */
export function ordenarTarefas(lista: Tarefa[]): Tarefa[] {
  return [...lista].sort((a, b) => {
    if (a.concluida !== b.concluida) return a.concluida ? 1 : -1;
    if (a.concluida && b.concluida) return (b.concluidaEm ?? 0) - (a.concluidaEm ?? 0);
    return (
      PESO_PRIORIDADE[a.prioridade] - PESO_PRIORIDADE[b.prioridade] ||
      (a.data ?? '9999-99-99').localeCompare(b.data ?? '9999-99-99') ||
      a.criadoEm - b.criadoEm
    );
  });
}

export function filtrarTarefas(lista: Tarefa[], filtro: FiltroTarefas): Tarefa[] {
  const filtradas =
    filtro === 'todas' ? lista : lista.filter((t) => (filtro === 'concluidas' ? t.concluida : !t.concluida));
  return ordenarTarefas(filtradas);
}

export type SituacaoPrazo = 'atrasada' | 'hoje' | 'futura' | 'sem-data';

export function situacaoPrazo(tarefa: Tarefa, hoje: DataISO): SituacaoPrazo {
  if (!tarefa.data) return 'sem-data';
  if (tarefa.data < hoje) return 'atrasada';
  if (tarefa.data === hoje) return 'hoje';
  return 'futura';
}

/** Texto curto do prazo: "Hoje", "Amanhã", "Ontem", "quinta, 5 de dez" ou "5 de dez de 2027". */
export function rotuloPrazo(data: DataISO, hoje: DataISO): string {
  const dias = differenceInCalendarDays(deISO(data), deISO(hoje));
  if (dias === 0) return 'Hoje';
  if (dias === 1) return 'Amanhã';
  if (dias === -1) return 'Ontem';
  const d = deISO(data);
  if (d.getFullYear() !== deISO(hoje).getFullYear()) return formatar(d, "d 'de' MMM 'de' yyyy");
  return formatar(d, "EEE, d 'de' MMM");
}

/** Tarefas para a página Hoje: pendentes atrasadas, de hoje e de prioridade alta; depois as demais. */
export function tarefasDoDia(lista: Tarefa[], hoje: DataISO): Tarefa[] {
  const pendentes = lista.filter((t) => !t.concluida);
  const urgente = (t: Tarefa) => {
    const s = situacaoPrazo(t, hoje);
    return s === 'atrasada' || s === 'hoje' || t.prioridade === 'alta';
  };
  return [...ordenarTarefas(pendentes.filter(urgente)), ...ordenarTarefas(pendentes.filter((t) => !urgente(t)))];
}
