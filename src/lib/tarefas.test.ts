import { describe, expect, it } from 'vitest';
import { filtrarTarefas, ordenarTarefas, rotuloPrazo, situacaoPrazo, tarefasDoDia } from './tarefas';
import type { Prioridade, Tarefa } from './tipos';

let seq = 0;
const t = (id: string, prioridade: Prioridade, extra: Partial<Tarefa> = {}): Tarefa => ({
  id,
  titulo: id,
  prioridade,
  concluida: false,
  criadoEm: ++seq,
  ...extra,
});

describe('ordenação de tarefas', () => {
  it('pendentes por prioridade, depois por data (sem data por último), depois criação', () => {
    const lista = [
      t('baixa', 'baixa'),
      t('media-sem-data', 'media'),
      t('media-dia-5', 'media', { data: '2026-12-05' }),
      t('alta', 'alta'),
      t('media-dia-3', 'media', { data: '2026-12-03' }),
    ];
    expect(ordenarTarefas(lista).map((x) => x.id)).toEqual([
      'alta',
      'media-dia-3',
      'media-dia-5',
      'media-sem-data',
      'baixa',
    ]);
  });

  it('concluídas vão para o fim, as mais recentes primeiro', () => {
    const lista = [
      t('feita-antes', 'alta', { concluida: true, concluidaEm: 100 }),
      t('pendente', 'baixa'),
      t('feita-depois', 'baixa', { concluida: true, concluidaEm: 200 }),
    ];
    expect(ordenarTarefas(lista).map((x) => x.id)).toEqual(['pendente', 'feita-depois', 'feita-antes']);
  });
});

describe('filtros', () => {
  const lista = [t('a', 'alta'), t('b', 'baixa', { concluida: true, concluidaEm: 1 })];
  it('separa pendentes e concluídas', () => {
    expect(filtrarTarefas(lista, 'pendentes').map((x) => x.id)).toEqual(['a']);
    expect(filtrarTarefas(lista, 'concluidas').map((x) => x.id)).toEqual(['b']);
    expect(filtrarTarefas(lista, 'todas')).toHaveLength(2);
  });
});

describe('prazos', () => {
  const hoje = '2026-12-02';
  it('classifica a situação', () => {
    expect(situacaoPrazo(t('x', 'media', { data: '2026-12-01' }), hoje)).toBe('atrasada');
    expect(situacaoPrazo(t('x', 'media', { data: hoje }), hoje)).toBe('hoje');
    expect(situacaoPrazo(t('x', 'media', { data: '2026-12-09' }), hoje)).toBe('futura');
    expect(situacaoPrazo(t('x', 'media'), hoje)).toBe('sem-data');
  });

  it('escreve rótulos amigáveis', () => {
    expect(rotuloPrazo('2026-12-02', hoje)).toBe('Hoje');
    expect(rotuloPrazo('2026-12-03', hoje)).toBe('Amanhã');
    expect(rotuloPrazo('2026-12-01', hoje)).toBe('Ontem');
    expect(rotuloPrazo('2026-12-10', hoje)).toBe('quinta, 10 de dez');
    expect(rotuloPrazo('2027-01-04', hoje)).toBe('4 de jan de 2027');
  });

  it('na página Hoje mostra atrasadas, de hoje e alta prioridade primeiro', () => {
    const lista = [
      t('futura-baixa', 'baixa', { data: '2026-12-20' }),
      t('alta-sem-data', 'alta'),
      t('hoje-media', 'media', { data: hoje }),
      t('atrasada-baixa', 'baixa', { data: '2026-11-30' }),
      t('feita', 'alta', { concluida: true, concluidaEm: 1 }),
    ];
    expect(tarefasDoDia(lista, hoje).map((x) => x.id)).toEqual([
      'alta-sem-data',
      'hoje-media',
      'atrasada-baixa',
      'futura-baixa',
    ]);
  });
});
