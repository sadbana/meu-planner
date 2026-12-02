import { describe, expect, it } from 'vitest';
import { alturaQuadro, inclinacao, limitarPosicao, posicaoNaTela, proximaPosicao, pxParaPct } from './postits';

describe('posição dos post-its', () => {
  it('não deixa sair pelas laterais nem pelo topo', () => {
    expect(limitarPosicao(-30, -10, 400, 176)).toEqual({ xPx: 0, yPx: 0 });
    expect(limitarPosicao(350, 80, 400, 176)).toEqual({ xPx: 224, yPx: 80 });
  });

  it('guarda x em % e reposiciona quando a tela muda de largura', () => {
    const x = pxParaPct(200, 800); // 25%
    expect(x).toBe(25);
    expect(posicaoNaTela({ x, y: 10 }, 400, 176)).toEqual({ xPx: 100, yPx: 10 });
    // numa tela estreita, continua inteiro dentro do quadro
    expect(posicaoNaTela({ x: 90, y: 10 }, 360, 168)).toEqual({ xPx: 192, yPx: 10 });
  });

  it('sugere a primeira vaga livre para um novo post-it', () => {
    expect(proximaPosicao([], 800, 176)).toEqual({ xPx: 0, yPx: 0 });
    const ocupados = [{ x: 0, y: 0 }];
    expect(proximaPosicao(ocupados, 800, 176)).toEqual({ xPx: 188, yPx: 0 });
    // linha cheia (2 colunas em 380px): vai para a linha seguinte
    const cheia = [{ x: 0, y: 0 }, { x: pxParaPct(188, 380), y: 0 }];
    expect(proximaPosicao(cheia, 380, 176)).toEqual({ xPx: 0, yPx: 162 });
  });

  it('o quadro cresce para caber os post-its', () => {
    expect(alturaQuadro([], 500)).toBe(500);
    expect(alturaQuadro([{ y: 900 }], 500)).toBe(1200);
  });
});

describe('inclinação', () => {
  it('é sempre a mesma para o mesmo post-it e fica entre -2,5° e 2,5°', () => {
    expect(inclinacao('abc')).toBe(inclinacao('abc'));
    const valores = ['a', 'b', 'c', 'p1', 'p2', 'p3', 'p4', '9f1e-77'].map(inclinacao);
    expect(valores.every((v) => v >= -2.5 && v <= 2.5)).toBe(true);
    expect(new Set(valores).size).toBeGreaterThan(5);
  });
});
