import {
  addDays,
  addMonths,
  addWeeks,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  parse,
  startOfMonth,
  startOfWeek,
} from 'date-fns';
import { ptBR } from 'date-fns/locale';
import type { Compromisso, DataISO, Horario } from './tipos';

export type Visao = 'dia' | 'semana' | 'mes';

/** A semana começa na segunda-feira. */
const OPCOES_SEMANA = { weekStartsOn: 1 as const };

export function paraISO(data: Date): DataISO {
  return format(data, 'yyyy-MM-dd');
}

/** Converte AAAA-MM-DD em Date no fuso local (meia-noite), sem deslocamento de UTC. */
export function deISO(iso: DataISO): Date {
  return parse(iso, 'yyyy-MM-dd', new Date(2000, 0, 1));
}

export function hojeISO(agora: Date = new Date()): DataISO {
  return paraISO(agora);
}

export function ehDataISOValida(valor: unknown): valor is DataISO {
  if (typeof valor !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false;
  const d = deISO(valor);
  return !Number.isNaN(d.getTime()) && paraISO(d) === valor;
}

export function ehHorarioValido(valor: unknown): valor is Horario {
  return typeof valor === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(valor);
}

/** Minutos desde a meia-noite para um horário HH:mm. */
export function minutosDoDia(h: Horario): number {
  const [hh, mm] = h.split(':').map(Number);
  return hh * 60 + mm;
}

export function deMinutos(min: number): Horario {
  const limitado = Math.max(0, Math.min(23 * 60 + 59, min));
  const hh = Math.floor(limitado / 60);
  const mm = limitado % 60;
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

/** O fim precisa ser depois do início, no mesmo dia. */
export function intervaloValido(inicio: Horario, fim: Horario): boolean {
  return ehHorarioValido(inicio) && ehHorarioValido(fim) && minutosDoDia(fim) > minutosDoDia(inicio);
}

/** Os 7 dias (segunda a domingo) da semana que contém `data`. */
export function diasDaSemana(data: Date): Date[] {
  const inicio = startOfWeek(data, OPCOES_SEMANA);
  return eachDayOfInterval({ start: inicio, end: addDays(inicio, 6) });
}

export interface DiaDaGrade {
  data: Date;
  iso: DataISO;
  doMes: boolean;
}

/** Grade do mês em semanas completas (segunda a domingo), incluindo dias vizinhos. */
export function gradeDoMes(data: Date): DiaDaGrade[][] {
  const inicio = startOfWeek(startOfMonth(data), OPCOES_SEMANA);
  const fim = endOfWeek(endOfMonth(data), OPCOES_SEMANA);
  const dias = eachDayOfInterval({ start: inicio, end: fim }).map((d) => ({
    data: d,
    iso: paraISO(d),
    doMes: isSameMonth(d, data),
  }));
  const semanas: DiaDaGrade[][] = [];
  for (let i = 0; i < dias.length; i += 7) semanas.push(dias.slice(i, i + 7));
  return semanas;
}

export function navegar(data: Date, visao: Visao, direcao: 1 | -1): Date {
  switch (visao) {
    case 'dia':
      return addDays(data, direcao);
    case 'semana':
      return addWeeks(data, direcao);
    case 'mes':
      return addMonths(data, direcao);
  }
}

function capitalizar(texto: string): string {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

export function formatar(data: Date, padrao: string): string {
  return format(data, padrao, { locale: ptBR });
}

/** Título do período exibido no topo da agenda. */
export function tituloPeriodo(data: Date, visao: Visao): string {
  if (visao === 'dia') {
    return capitalizar(formatar(data, "EEEE, d 'de' MMMM 'de' yyyy"));
  }
  if (visao === 'mes') {
    return capitalizar(formatar(data, "MMMM 'de' yyyy"));
  }
  const dias = diasDaSemana(data);
  const ini = dias[0];
  const fim = dias[6];
  if (ini.getFullYear() !== fim.getFullYear()) {
    return `${formatar(ini, "d 'de' MMM 'de' yyyy")} – ${formatar(fim, "d 'de' MMM 'de' yyyy")}`;
  }
  if (ini.getMonth() !== fim.getMonth()) {
    return `${formatar(ini, "d 'de' MMM")} – ${formatar(fim, "d 'de' MMM 'de' yyyy")}`;
  }
  return `${formatar(ini, 'd')} – ${formatar(fim, "d 'de' MMMM 'de' yyyy")}`;
}

export const NOMES_DIAS_CURTOS = ['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'];

export function ordenarCompromissos(lista: Compromisso[]): Compromisso[] {
  return [...lista].sort(
    (a, b) =>
      a.data.localeCompare(b.data) ||
      minutosDoDia(a.inicio) - minutosDoDia(b.inicio) ||
      minutosDoDia(a.fim) - minutosDoDia(b.fim) ||
      a.titulo.localeCompare(b.titulo, 'pt-BR'),
  );
}

export function compromissosDoDia(lista: Compromisso[], iso: DataISO): Compromisso[] {
  return ordenarCompromissos(lista.filter((c) => c.data === iso));
}

/** Agrupa compromissos por data, já ordenados. */
export function agruparPorDia(lista: Compromisso[]): Map<DataISO, Compromisso[]> {
  const mapa = new Map<DataISO, Compromisso[]>();
  for (const c of ordenarCompromissos(lista)) {
    const grupo = mapa.get(c.data);
    if (grupo) grupo.push(c);
    else mapa.set(c.data, [c]);
  }
  return mapa;
}

export interface PosicaoNoDia {
  compromisso: Compromisso;
  coluna: number;
  totalColunas: number;
}

/**
 * Distribui compromissos de um mesmo dia em colunas para que os que se sobrepõem
 * fiquem lado a lado na visão diária.
 */
export function distribuirEmColunas(lista: Compromisso[]): PosicaoNoDia[] {
  const ordenados = ordenarCompromissos(lista);
  const resultado: PosicaoNoDia[] = [];
  let grupo: PosicaoNoDia[] = [];
  let fimColunas: number[] = [];
  let fimDoGrupo = -1;

  const fecharGrupo = () => {
    const total = fimColunas.length;
    for (const p of grupo) p.totalColunas = total;
    resultado.push(...grupo);
    grupo = [];
    fimColunas = [];
  };

  for (const c of ordenados) {
    const ini = minutosDoDia(c.inicio);
    const fim = minutosDoDia(c.fim);
    if (grupo.length > 0 && ini >= fimDoGrupo) fecharGrupo();
    let coluna = fimColunas.findIndex((f) => f <= ini);
    if (coluna === -1) {
      coluna = fimColunas.length;
      fimColunas.push(fim);
    } else {
      fimColunas[coluna] = fim;
    }
    grupo.push({ compromisso: c, coluna, totalColunas: 1 });
    fimDoGrupo = grupo.length === 1 ? fim : Math.max(fimDoGrupo, fim);
  }
  if (grupo.length > 0) fecharGrupo();
  return resultado;
}

/** Próxima hora cheia a partir de agora, para sugerir horário de novos compromissos. */
export function sugestaoDeHorario(agora: Date = new Date()): { inicio: Horario; fim: Horario } {
  const proxima = Math.min(agora.getHours() + 1, 22);
  return { inicio: deMinutos(proxima * 60), fim: deMinutos((proxima + 1) * 60) };
}
