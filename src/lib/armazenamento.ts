import { ehDataISOValida, ehHorarioValido, intervaloValido } from './datas';
import type {
  BlocoLousa,
  Compromisso,
  CorPostIt,
  DadosApp,
  PostIt,
  Prioridade,
  Tarefa,
} from './tipos';
import { VERSAO_DADOS } from './tipos';

export const CHAVE_DADOS = 'planner:dados';
export const CHAVE_CORROMPIDOS = 'planner:dados-corrompidos';

/** Interface mínima de armazenamento (compatível com localStorage), facilita os testes. */
export interface Armazenamento {
  getItem(chave: string): string | null;
  setItem(chave: string, valor: string): void;
}

export function dadosVazios(): DadosApp {
  return { versao: VERSAO_DADOS, compromissos: [], tarefas: [], blocos: [], postits: [] };
}

export class ErroDeDados extends Error {}

const ehObjeto = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
const texto = (v: unknown): v is string => typeof v === 'string';
const numero = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

const PRIORIDADES: Prioridade[] = ['baixa', 'media', 'alta'];
const CORES: CorPostIt[] = ['amarelo', 'verde', 'azul', 'rosa', 'lavanda', 'creme'];

function lerCompromisso(v: unknown): Compromisso | null {
  if (!ehObjeto(v)) return null;
  const { id, titulo, data, inicio, fim, observacao, criadoEm, atualizadoEm } = v;
  if (!texto(id) || !texto(titulo) || !ehDataISOValida(data)) return null;
  if (!ehHorarioValido(inicio) || !ehHorarioValido(fim) || !intervaloValido(inicio, fim)) return null;
  return {
    id,
    titulo,
    data,
    inicio,
    fim,
    ...(texto(observacao) && observacao ? { observacao } : {}),
    criadoEm: numero(criadoEm) ? criadoEm : Date.now(),
    atualizadoEm: numero(atualizadoEm) ? atualizadoEm : Date.now(),
  };
}

function lerTarefa(v: unknown): Tarefa | null {
  if (!ehObjeto(v)) return null;
  const { id, titulo, concluida, prioridade, data, criadoEm, concluidaEm } = v;
  if (!texto(id) || !texto(titulo)) return null;
  return {
    id,
    titulo,
    concluida: concluida === true,
    prioridade: PRIORIDADES.includes(prioridade as Prioridade) ? (prioridade as Prioridade) : 'media',
    ...(ehDataISOValida(data) ? { data } : {}),
    criadoEm: numero(criadoEm) ? criadoEm : Date.now(),
    ...(numero(concluidaEm) ? { concluidaEm } : {}),
  };
}

function lerBloco(v: unknown, indice: number): BlocoLousa | null {
  if (!ehObjeto(v)) return null;
  const { id, titulo, conteudo, ordem, atualizadoEm } = v;
  if (!texto(id)) return null;
  return {
    id,
    titulo: texto(titulo) ? titulo : '',
    conteudo: texto(conteudo) ? conteudo : '',
    ordem: numero(ordem) ? ordem : indice,
    atualizadoEm: numero(atualizadoEm) ? atualizadoEm : Date.now(),
  };
}

function lerPostIt(v: unknown): PostIt | null {
  if (!ehObjeto(v)) return null;
  const { id, texto: conteudo, cor, x, y, fixado, z, atualizadoEm } = v;
  if (!texto(id)) return null;
  return {
    id,
    texto: texto(conteudo) ? conteudo : '',
    cor: CORES.includes(cor as CorPostIt) ? (cor as CorPostIt) : 'amarelo',
    x: numero(x) ? Math.max(0, Math.min(100, x)) : 0,
    y: numero(y) ? Math.max(0, y) : 0,
    fixado: fixado === true,
    z: numero(z) ? z : 0,
    atualizadoEm: numero(atualizadoEm) ? atualizadoEm : Date.now(),
  };
}

function lerLista<T>(v: unknown, ler: (item: unknown, i: number) => T | null): T[] {
  if (v === undefined) return [];
  if (!Array.isArray(v)) throw new ErroDeDados('Formato de lista inválido.');
  const vistos = new Set<string>();
  const saida: T[] = [];
  v.forEach((item, i) => {
    const lido = ler(item, i) as (T & { id: string }) | null;
    if (lido && !vistos.has(lido.id)) {
      vistos.add(lido.id);
      saida.push(lido);
    }
  });
  return saida;
}

/**
 * Valida e normaliza dados vindos do armazenamento ou de um arquivo de backup.
 * Itens individuais inválidos são descartados; uma estrutura inválida gera ErroDeDados.
 */
export function validarDados(bruto: unknown): DadosApp {
  if (!ehObjeto(bruto)) throw new ErroDeDados('O conteúdo não é um backup do planner.');
  const versao = bruto.versao;
  if (!numero(versao)) throw new ErroDeDados('O arquivo não informa a versão dos dados.');
  if (versao > VERSAO_DADOS) {
    throw new ErroDeDados('Este backup foi feito por uma versão mais nova do app.');
  }
  return {
    versao: VERSAO_DADOS,
    compromissos: lerLista(bruto.compromissos, lerCompromisso),
    tarefas: lerLista(bruto.tarefas, lerTarefa),
    blocos: lerLista(bruto.blocos, lerBloco),
    postits: lerLista(bruto.postits, lerPostIt),
  };
}

/**
 * Carrega os dados salvos. Se estiverem corrompidos, guarda uma cópia em
 * CHAVE_CORROMPIDOS (para não perder nada) e começa do zero.
 */
export function carregar(armazenamento: Armazenamento): DadosApp {
  const bruto = armazenamento.getItem(CHAVE_DADOS);
  if (bruto === null) return dadosVazios();
  try {
    return validarDados(JSON.parse(bruto));
  } catch {
    try {
      armazenamento.setItem(CHAVE_CORROMPIDOS, bruto);
    } catch {
      /* sem espaço: segue mesmo assim */
    }
    return dadosVazios();
  }
}

/** Salva os dados. Retorna false se o armazenamento recusar (ex.: cota cheia). */
export function salvar(armazenamento: Armazenamento, dados: DadosApp): boolean {
  try {
    armazenamento.setItem(CHAVE_DADOS, JSON.stringify(dados));
    return true;
  } catch {
    return false;
  }
}
