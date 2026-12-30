// Estado compartilhado do desenho: contexto do canvas, tamanho, tema e ponteiro.
// Só este módulo guarda o que muda; os outros leem daqui e alteram pelas funções define*

// alvos do ponteiro no desenho: refeitos a cada quadro
export let alvos = [];

export const registraAlvo = (k, x, y, w, h, r, f) =>
  alvos.push({
    k,
    x,
    y,
    w,
    h,
    r,
    f,
  });

export const ELEVACAO = {};

export let emDestaque = null;

export const ponteiro = {
  x: 0,
  y: 0,
  f: 0,
  a: 0,
};

export let tema = "dark";

export let ctx;

export let largura;

export let altura;

export let densidade = 1;

export let estreito = true;

export function definePalco(l, a, e, maximo) {
  largura = l;
  altura = a;
  estreito = e;
  densidade = Math.min(devicePixelRatio || 1, l * a > 5e5 ? 2 : maximo);
}

export const semMovimento = matchMedia("(prefers-reduced-motion:reduce)").matches;

export function defineAlvos(valor) {
  alvos = valor;
}

export function defineEmDestaque(valor) {
  emDestaque = valor;
}

export function defineTema(valor) {
  tema = valor;
}

export function defineCtx(valor) {
  ctx = valor;
}
