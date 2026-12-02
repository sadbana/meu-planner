import type { CorPostIt, PostIt } from './tipos';

export const CORES_POSTIT: { id: CorPostIt; nome: string; fundo: string }[] = [
  { id: 'amarelo', nome: 'Amarelo', fundo: '#FFF4B8' },
  { id: 'verde', nome: 'Verde', fundo: '#DDF0D5' },
  { id: 'azul', nome: 'Azul', fundo: '#D9ECF7' },
  { id: 'rosa', nome: 'Rosa', fundo: '#F8DCE4' },
  { id: 'lavanda', nome: 'Lavanda', fundo: '#E7E0F5' },
  { id: 'creme', nome: 'Creme', fundo: '#F6EEDC' },
];

export const corDoPostIt = (cor: CorPostIt) => CORES_POSTIT.find((c) => c.id === cor)?.fundo ?? CORES_POSTIT[0].fundo;

/** Largura do post-it em px, conforme a largura do quadro. */
export function larguraPostIt(larguraQuadro: number): number {
  return larguraQuadro < 420 ? Math.floor((larguraQuadro - 24) / 2) : 176;
}

export const ALTURA_POSTIT = 150;

/** x é guardado em % da largura do quadro, para o post-it se manter no lugar se a tela mudar de tamanho. */
export function pctParaPx(xPct: number, larguraQuadro: number): number {
  return (xPct / 100) * larguraQuadro;
}

export function pxParaPct(xPx: number, larguraQuadro: number): number {
  return larguraQuadro > 0 ? (xPx / larguraQuadro) * 100 : 0;
}

/** Mantém o post-it inteiro dentro do quadro (horizontalmente) e abaixo do topo. */
export function limitarPosicao(
  xPx: number,
  yPx: number,
  larguraQuadro: number,
  larguraNota: number,
): { xPx: number; yPx: number } {
  const maxX = Math.max(0, larguraQuadro - larguraNota);
  return {
    xPx: Math.round(Math.min(Math.max(0, xPx), maxX)),
    yPx: Math.round(Math.max(0, yPx)),
  };
}

/** Posição em px onde um post-it de largura `larguraNota` aparece na tela atual. */
export function posicaoNaTela(p: Pick<PostIt, 'x' | 'y'>, larguraQuadro: number, larguraNota: number) {
  return limitarPosicao(pctParaPx(p.x, larguraQuadro), p.y, larguraQuadro, larguraNota);
}

/**
 * Sugere onde colocar um novo post-it: a primeira vaga livre de uma grade,
 * percorrendo linha a linha. Se não houver vaga, vai para baixo de todos.
 */
export function proximaPosicao(
  existentes: Pick<PostIt, 'x' | 'y'>[],
  larguraQuadro: number,
  larguraNota: number,
): { xPx: number; yPx: number } {
  const espaco = 12;
  const colunas = Math.max(1, Math.floor((larguraQuadro + espaco) / (larguraNota + espaco)));
  const ocupado = (x: number, y: number) =>
    existentes.some((p) => {
      const pos = posicaoNaTela(p, larguraQuadro, larguraNota);
      return Math.abs(pos.xPx - x) < larguraNota * 0.6 && Math.abs(pos.yPx - y) < ALTURA_POSTIT * 0.6;
    });
  for (let linha = 0; linha < 50; linha++) {
    for (let col = 0; col < colunas; col++) {
      const x = col * (larguraNota + espaco);
      const y = linha * (ALTURA_POSTIT + espaco);
      if (!ocupado(x, y)) return limitarPosicao(x, y, larguraQuadro, larguraNota);
    }
  }
  const maxY = existentes.reduce((m, p) => Math.max(m, p.y), 0);
  return { xPx: 0, yPx: maxY + ALTURA_POSTIT + espaco };
}

/** Altura do quadro: cabe todos os post-its com folga para arrastar para baixo. */
export function alturaQuadro(postits: Pick<PostIt, 'y'>[], alturaMinima: number): number {
  const maxY = postits.reduce((m, p) => Math.max(m, p.y), 0);
  return Math.max(alturaMinima, maxY + ALTURA_POSTIT * 2);
}

/** Inclinação fixa (em graus, entre -2,5 e 2,5) derivada do id, para cada post-it ter "seu jeito". */
export function inclinacao(id: string): number {
  // FNV-1a: espalha bem até ids parecidos.
  let h = 0x811c9dc5;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 0x01000193);
  // Mistura final (fmix32) para ids quase iguais terem inclinações bem diferentes.
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return Math.round(((h >>> 0) / 0xffffffff) * 50 - 25) / 10;
}
