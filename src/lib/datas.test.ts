import { describe, expect, it } from 'vitest';
import {
  agruparPorDia,
  deISO,
  diasDaSemana,
  distribuirEmColunas,
  ehDataISOValida,
  gradeDoMes,
  intervaloValido,
  navegar,
  paraISO,
  sugestaoDeHorario,
  tituloPeriodo,
} from './datas';
import type { Compromisso } from './tipos';

const comp = (id: string, data: string, inicio: string, fim: string): Compromisso => ({
  id,
  titulo: id,
  data,
  inicio,
  fim,
  criadoEm: 0,
  atualizadoEm: 0,
});

describe('conversão de datas', () => {
  it('converte ida e volta sem deslocamento de fuso', () => {
    expect(paraISO(deISO('2026-12-02'))).toBe('2026-12-02');
    expect(deISO('2026-01-01').getDate()).toBe(1);
  });

  it('valida datas ISO', () => {
    expect(ehDataISOValida('2028-02-29')).toBe(true); // ano bissexto
    expect(ehDataISOValida('2026-02-29')).toBe(false);
    expect(ehDataISOValida('2026-13-01')).toBe(false);
    expect(ehDataISOValida('02/12/2026')).toBe(false);
    expect(ehDataISOValida(20261202)).toBe(false);
  });

  it('exige fim depois do início', () => {
    expect(intervaloValido('09:00', '10:00')).toBe(true);
    expect(intervaloValido('10:00', '10:00')).toBe(false);
    expect(intervaloValido('10:00', '09:30')).toBe(false);
    expect(intervaloValido('25:00', '26:00')).toBe(false);
  });
});

describe('semana (começa na segunda)', () => {
  it('quarta-feira pertence à semana de segunda a domingo', () => {
    const dias = diasDaSemana(deISO('2026-12-02')).map(paraISO);
    expect(dias).toEqual([
      '2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03',
      '2026-12-04', '2026-12-05', '2026-12-06',
    ]);
  });

  it('domingo é o último dia da semana', () => {
    const dias = diasDaSemana(deISO('2026-12-06')).map(paraISO);
    expect(dias[0]).toBe('2026-11-30');
    expect(dias[6]).toBe('2026-12-06');
  });

  it('atravessa a virada de ano', () => {
    const dias = diasDaSemana(deISO('2027-01-01')).map(paraISO);
    expect(dias[0]).toBe('2026-12-28');
    expect(dias[6]).toBe('2027-01-03');
  });
});

describe('grade do mês', () => {
  it('dezembro de 2026 tem 5 semanas começando na segunda 30/11', () => {
    const grade = gradeDoMes(deISO('2026-12-15'));
    expect(grade).toHaveLength(5);
    expect(grade.every((s) => s.length === 7)).toBe(true);
    expect(grade[0][0].iso).toBe('2026-11-30');
    expect(grade[0][0].doMes).toBe(false);
    expect(grade[0][1].iso).toBe('2026-12-01');
    expect(grade[4][6].iso).toBe('2027-01-03');
  });

  it('fevereiro de 2027 começa na segunda e cabe em 4 semanas', () => {
    const grade = gradeDoMes(deISO('2027-02-10'));
    expect(grade).toHaveLength(4);
    expect(grade[0][0].iso).toBe('2027-02-01');
    expect(grade.flat().every((d) => d.doMes)).toBe(true);
  });

  it('meses que começam no domingo usam 6 semanas quando necessário', () => {
    // 1º de agosto de 2027 é domingo; agosto tem 31 dias
    const grade = gradeDoMes(deISO('2027-08-01'));
    expect(grade).toHaveLength(6);
    expect(grade[0][6].iso).toBe('2027-08-01');
  });

  it('inclui o dia 29 em fevereiro de ano bissexto', () => {
    const dias = gradeDoMes(deISO('2028-02-01')).flat().filter((d) => d.doMes);
    expect(dias).toHaveLength(29);
  });
});

describe('navegação', () => {
  it('avança e volta dia, semana e mês', () => {
    const base = deISO('2026-12-31');
    expect(paraISO(navegar(base, 'dia', 1))).toBe('2027-01-01');
    expect(paraISO(navegar(base, 'semana', -1))).toBe('2026-12-24');
    expect(paraISO(navegar(base, 'mes', 1))).toBe('2027-01-31');
  });

  it('ajusta fim de mês ao navegar para mês mais curto', () => {
    expect(paraISO(navegar(deISO('2027-01-31'), 'mes', 1))).toBe('2027-02-28');
  });
});

describe('títulos em português', () => {
  it('formata dia, semana e mês', () => {
    expect(tituloPeriodo(deISO('2026-12-02'), 'dia')).toBe('Quarta-feira, 2 de dezembro de 2026');
    expect(tituloPeriodo(deISO('2026-12-02'), 'mes')).toBe('Dezembro de 2026');
    expect(tituloPeriodo(deISO('2026-12-09'), 'semana')).toBe('7 – 13 de dezembro de 2026');
    expect(tituloPeriodo(deISO('2026-12-02'), 'semana')).toBe('30 de nov – 6 de dez de 2026');
    expect(tituloPeriodo(deISO('2026-12-30'), 'semana')).toBe(
      '28 de dez de 2026 – 3 de jan de 2027',
    );
  });
});

describe('compromissos', () => {
  it('agrupa por dia em ordem de horário', () => {
    const mapa = agruparPorDia([
      comp('b', '2026-12-02', '14:00', '15:00'),
      comp('a', '2026-12-02', '08:00', '09:00'),
      comp('c', '2026-12-01', '10:00', '11:00'),
    ]);
    expect([...mapa.keys()]).toEqual(['2026-12-01', '2026-12-02']);
    expect(mapa.get('2026-12-02')!.map((c) => c.id)).toEqual(['a', 'b']);
  });

  it('coloca compromissos sobrepostos em colunas diferentes', () => {
    const pos = distribuirEmColunas([
      comp('a', '2026-12-02', '09:00', '10:00'),
      comp('b', '2026-12-02', '09:30', '11:00'),
      comp('c', '2026-12-02', '10:00', '10:30'),
      comp('d', '2026-12-02', '12:00', '13:00'),
    ]);
    const por = Object.fromEntries(pos.map((p) => [p.compromisso.id, p]));
    expect(por.a.coluna).toBe(0);
    expect(por.b.coluna).toBe(1);
    expect(por.c.coluna).toBe(0); // reaproveita a coluna de "a", que terminou às 10:00
    expect(por.a.totalColunas).toBe(2);
    expect(por.d).toMatchObject({ coluna: 0, totalColunas: 1 });
  });

  it('sugere a próxima hora cheia', () => {
    expect(sugestaoDeHorario(new Date(2026, 11, 2, 9, 40))).toEqual({ inicio: '10:00', fim: '11:00' });
    expect(sugestaoDeHorario(new Date(2026, 11, 2, 23, 10))).toEqual({ inicio: '22:00', fim: '23:00' });
  });
});
