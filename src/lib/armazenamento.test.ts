import { describe, expect, it } from 'vitest';
import {
  CHAVE_CORROMPIDOS,
  CHAVE_DADOS,
  ErroDeDados,
  carregar,
  dadosVazios,
  salvar,
  validarDados,
} from './armazenamento';
import type { Armazenamento } from './armazenamento';
import type { DadosApp } from './tipos';

function memoria(inicial: Record<string, string> = {}): Armazenamento & { mapa: Map<string, string> } {
  const mapa = new Map(Object.entries(inicial));
  return {
    mapa,
    getItem: (k) => mapa.get(k) ?? null,
    setItem: (k, v) => void mapa.set(k, v),
  };
}

const exemplo: DadosApp = {
  versao: 1,
  compromissos: [
    {
      id: 'c1',
      titulo: 'Dentista',
      data: '2026-12-02',
      inicio: '09:00',
      fim: '10:00',
      observacao: 'Levar exames',
      criadoEm: 1,
      atualizadoEm: 2,
    },
  ],
  tarefas: [{ id: 't1', titulo: 'Pagar conta', concluida: false, prioridade: 'alta', data: '2026-12-03', criadoEm: 1 }],
  blocos: [{ id: 'b1', titulo: 'Ideias', conteudo: 'Viagem', ordem: 0, atualizadoEm: 1 }],
  postits: [{ id: 'p1', texto: 'Ligar pra mãe', cor: 'rosa', x: 10, y: 20, fixado: true, z: 1, atualizadoEm: 1 }],
};

describe('salvar e carregar', () => {
  it('começa vazio quando não há nada salvo', () => {
    expect(carregar(memoria())).toEqual(dadosVazios());
  });

  it('salva e carrega os mesmos dados', () => {
    const arm = memoria();
    expect(salvar(arm, exemplo)).toBe(true);
    expect(carregar(arm)).toEqual(exemplo);
  });

  it('guarda uma cópia e recomeça quando o conteúdo está corrompido', () => {
    const arm = memoria({ [CHAVE_DADOS]: '{isso não é json' });
    expect(carregar(arm)).toEqual(dadosVazios());
    expect(arm.mapa.get(CHAVE_CORROMPIDOS)).toBe('{isso não é json');
  });

  it('retorna false quando o armazenamento recusa a gravação', () => {
    const cheio: Armazenamento = {
      getItem: () => null,
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
    };
    expect(salvar(cheio, exemplo)).toBe(false);
  });
});

describe('validação dos dados', () => {
  it('rejeita conteúdo que não é um backup', () => {
    expect(() => validarDados(null)).toThrow(ErroDeDados);
    expect(() => validarDados([])).toThrow(ErroDeDados);
    expect(() => validarDados({ compromissos: [] })).toThrow(/versão/);
    expect(() => validarDados({ versao: 1, tarefas: 'x' })).toThrow(ErroDeDados);
  });

  it('rejeita backup de versão mais nova', () => {
    expect(() => validarDados({ versao: 99 })).toThrow(/mais nova/);
  });

  it('descarta itens inválidos e duplicados, mantendo os válidos', () => {
    const dados = validarDados({
      versao: 1,
      compromissos: [
        exemplo.compromissos[0],
        { ...exemplo.compromissos[0] }, // id repetido
        { id: 'c2', titulo: 'Sem horário', data: '2026-12-02' },
        { id: 'c3', titulo: 'Fim antes do início', data: '2026-12-02', inicio: '10:00', fim: '09:00' },
        { id: 'c4', titulo: 'Data inválida', data: '2026-02-30', inicio: '10:00', fim: '11:00' },
      ],
    });
    expect(dados.compromissos.map((c) => c.id)).toEqual(['c1']);
    expect(dados.tarefas).toEqual([]);
  });

  it('corrige campos opcionais fora do padrão', () => {
    const dados = validarDados({
      versao: 1,
      tarefas: [{ id: 't', titulo: 'x', prioridade: 'urgente', data: 'amanhã' }],
      postits: [{ id: 'p', texto: 'oi', cor: 'roxo-neon', x: 140, y: -5 }],
    });
    expect(dados.tarefas[0]).toMatchObject({ prioridade: 'media', concluida: false });
    expect(dados.tarefas[0].data).toBeUndefined();
    expect(dados.postits[0]).toMatchObject({ cor: 'amarelo', x: 100, y: 0, fixado: false });
  });
});
