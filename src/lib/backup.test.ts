import { describe, expect, it } from 'vitest';
import { ErroDeDados, dadosVazios } from './armazenamento';
import { aplicarImportacao, descreverResumo, gerarBackup, lerBackup, nomeDoArquivo, resumir } from './backup';
import type { DadosApp } from './tipos';

const base: DadosApp = {
  versao: 1,
  compromissos: [
    { id: 'c1', titulo: 'Dentista', data: '2026-12-02', inicio: '09:00', fim: '10:00', criadoEm: 1, atualizadoEm: 10 },
  ],
  tarefas: [{ id: 't1', titulo: 'Pagar conta', concluida: false, prioridade: 'alta', criadoEm: 1 }],
  blocos: [{ id: 'b1', titulo: 'Ideias', conteudo: 'Viagem', ordem: 0, atualizadoEm: 1 }],
  postits: [{ id: 'p1', texto: 'Oi', cor: 'rosa', x: 10, y: 20, fixado: true, z: 1, atualizadoEm: 1 }],
};

describe('exportar e importar', () => {
  it('o backup exportado volta igual ao importar', () => {
    const texto = gerarBackup(base, new Date('2026-12-02T12:00:00Z'));
    expect(JSON.parse(texto)).toMatchObject({ app: 'meu-planner', exportadoEm: '2026-12-02T12:00:00.000Z' });
    expect(lerBackup(texto)).toEqual(base);
  });

  it('nomeia o arquivo com a data', () => {
    expect(nomeDoArquivo(new Date(2026, 11, 2))).toBe('planner-backup-2026-12-02.json');
  });

  it('recusa arquivos inválidos com mensagem clara', () => {
    expect(() => lerBackup('não é json')).toThrow(/JSON válido/);
    expect(() => lerBackup('{"qualquer":"coisa"}')).toThrow(ErroDeDados);
    expect(() => lerBackup('[1,2,3]')).toThrow(/não é um backup/);
  });

  it('resume o conteúdo em português', () => {
    expect(descreverResumo(resumir(base))).toBe('1 compromisso, 1 tarefa, 1 bloco da lousa, 1 post-it');
    expect(descreverResumo(resumir(dadosVazios()))).toBe('0 compromissos, 0 tarefas, 0 blocos da lousa, 0 post-its');
  });
});

describe('aplicar importação', () => {
  const importado: DadosApp = {
    versao: 1,
    compromissos: [
      { ...base.compromissos[0], titulo: 'Dentista (remarcado)', atualizadoEm: 20 },
      { id: 'c2', titulo: 'Cinema', data: '2026-12-05', inicio: '19:00', fim: '21:00', criadoEm: 5, atualizadoEm: 5 },
    ],
    tarefas: [],
    blocos: [{ id: 'b2', titulo: 'Compras', conteudo: '', ordem: 0, atualizadoEm: 3 }],
    postits: [{ ...base.postits[0], texto: 'Versão antiga', atualizadoEm: 0 }],
  };

  it('substituir troca tudo pelo conteúdo do arquivo', () => {
    expect(aplicarImportacao(base, importado, 'substituir')).toEqual(importado);
  });

  it('mesclar junta os itens e mantém a versão mais recente de cada um', () => {
    const r = aplicarImportacao(base, importado, 'mesclar');
    expect(r.compromissos.map((c) => c.titulo).sort()).toEqual(['Cinema', 'Dentista (remarcado)']);
    expect(r.tarefas.map((t) => t.id)).toEqual(['t1']);
    expect(r.postits[0].texto).toBe('Oi'); // a versão atual é mais nova que a do arquivo
    expect(r.blocos.map((b) => [b.id, b.ordem])).toEqual([
      ['b1', 0],
      ['b2', 1],
    ]);
  });
});
