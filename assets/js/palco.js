// Peças comuns das cenas em 3D: câmera por chaves, estilo sem repetição e textos que entram e saem.
import { mix, suave, trecho } from "./rolagem.js";

// Só escreve no estilo o que mudou: variável em elemento alto recalcula o estilo de tudo abaixo dele
const dito = new WeakMap();
export function por(el, n, v) { let m = dito.get(el); if (!m) dito.set(el, m = {}); v = String(v); if (m[n] !== v) { m[n] = v; el.style.setProperty(n, v); } }

export const mostrar = (el, o, sobe = 1) => { por(el, "--o", o.toFixed(3)); por(el, "--vis", o > 0.02 ? "visible" : "hidden"); por(el, "--dy", `${((1 - o) * 36 * sobe).toFixed(1)}px`); };
export function janela(p, [e0, e1, s0, s1]) { return trecho(p, e0, e1) * (1 - trecho(p, s0, s1)); }

// Chave: p, rx e rz em graus, s escala, f foco no mundo (x, y, camada), o posição na tela (fração da largura e da altura)
export function camera(chaves, p, { vao, W, H, u, cheio = u }) {
  let i = 1; while (i < chaves.length - 1 && p > chaves[i].p) i++;
  const a = chaves[i - 1], b = chaves[i], t = suave(trecho(p, a.p, b.p));
  const k = (n) => mix(a[n], b[n], t), v = (n, j) => mix(a[n][j], b[n][j], t);
  const esc = (c) => (c.cheio ? cheio * c.s : u * c.s);
  return `translate(${(v("o", 0) * W).toFixed(2)}px, ${(v("o", 1) * H).toFixed(2)}px) scale(${mix(esc(a), esc(b), t).toFixed(4)}) rotateX(${k("rx").toFixed(3)}deg) rotateZ(${k("rz").toFixed(3)}deg) translate3d(${-v("f", 0)}px, ${-v("f", 1)}px, ${(v("f", 2) * vao).toFixed(1)}px)`;
}
