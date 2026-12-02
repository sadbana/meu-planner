import { ErroDeDados, validarDados } from './armazenamento';
import type { DadosApp } from './tipos';

export type ModoImportacao = 'substituir' | 'mesclar';

export interface ResumoDados {
  compromissos: number;
  tarefas: number;
  blocos: number;
  postits: number;
}

export function resumir(d: DadosApp): ResumoDados {
  return {
    compromissos: d.compromissos.length,
    tarefas: d.tarefas.length,
    blocos: d.blocos.length,
    postits: d.postits.length,
  };
}

export function descreverResumo(r: ResumoDados): string {
  const partes = [
    [r.compromissos, 'compromisso', 'compromissos'],
    [r.tarefas, 'tarefa', 'tarefas'],
    [r.blocos, 'bloco da lousa', 'blocos da lousa'],
    [r.postits, 'post-it', 'post-its'],
  ] as const;
  return partes.map(([n, um, varios]) => `${n} ${n === 1 ? um : varios}`).join(', ');
}

/** Conteúdo do arquivo de backup (JSON legível). */
export function gerarBackup(dados: DadosApp, agora: Date = new Date()): string {
  return JSON.stringify({ app: 'meu-planner', exportadoEm: agora.toISOString(), ...dados }, null, 2);
}

export function nomeDoArquivo(agora: Date = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `planner-backup-${agora.getFullYear()}-${p(agora.getMonth() + 1)}-${p(agora.getDate())}.json`;
}

/** Lê o texto de um arquivo de backup. Lança ErroDeDados com mensagem amigável se for inválido. */
export function lerBackup(texto: string): DadosApp {
  let bruto: unknown;
  try {
    bruto = JSON.parse(texto);
  } catch {
    throw new ErroDeDados('O arquivo não é um JSON válido.');
  }
  return validarDados(bruto);
}

function mesclarLista<T extends { id: string }>(atuais: T[], importados: T[], dataDe: (x: T) => number): T[] {
  const mapa = new Map(atuais.map((x) => [x.id, x]));
  for (const novo of importados) {
    const atual = mapa.get(novo.id);
    if (!atual || dataDe(novo) >= dataDe(atual)) mapa.set(novo.id, novo);
  }
  return [...mapa.values()];
}

/**
 * Substituir: os dados do arquivo ocupam o lugar dos atuais.
 * Mesclar: junta os dois; quando o mesmo item existe nos dois, fica a versão alterada por último.
 */
export function aplicarImportacao(atuais: DadosApp, importados: DadosApp, modo: ModoImportacao): DadosApp {
  if (modo === 'substituir') return importados;
  const blocos = mesclarLista(atuais.blocos, importados.blocos, (b) => b.atualizadoEm);
  return {
    versao: atuais.versao,
    compromissos: mesclarLista(atuais.compromissos, importados.compromissos, (c) => c.atualizadoEm),
    tarefas: mesclarLista(atuais.tarefas, importados.tarefas, (t) => t.concluidaEm ?? t.criadoEm),
    // Reordena os blocos para manter a ordem sem números repetidos.
    blocos: [...blocos].sort((a, b) => a.ordem - b.ordem).map((b, i) => ({ ...b, ordem: i })),
    postits: mesclarLista(atuais.postits, importados.postits, (p) => p.atualizadoEm),
  };
}
