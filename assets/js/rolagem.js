// Um laço só para a página: cada cena diz seu alvo pela rolagem, e o valor chega lá com amortecimento.
export const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const trecho = (v, a, b) => lim((v - a) / (b - a));
export const suave = (t) => t * t * t * (t * (t * 6 - 15) + 10);
export const mix = (a, b, t) => a + (b - a) * t;

const cenas = [];
let quadro = 0, antes = 0;
// Sem a classe "anima" (menos movimento ou tela muito baixa) toda cena fica no estado final.
export const anima = () => document.documentElement.classList.contains("anima");
export function cena(el, alvo, pintar) {
  const c = { el, alvo, pintar, v: null, visivel: false };
  cenas.push(c);
  new IntersectionObserver(([e]) => { c.visivel = e.isIntersecting; if (e.isIntersecting) { c.sujo = true; acordar(); } }, { rootMargin: "20% 0px" }).observe(el);
  return c;
}
// presa: progresso dentro de uma seção mais alta que a tela. passagem: enquanto o elemento cruza a tela.
export const presa = (el) => () => { const r = el.getBoundingClientRect(); return lim(-r.top / Math.max(1, r.height - innerHeight)); };
export const passagem = (el, a = 0.15, b = 0.85) => () => trecho((innerHeight - el.getBoundingClientRect().top) / innerHeight, a, b);

function passo(t) {
  const dt = Math.min(50, t - antes || 16); antes = t; quadro = 0;
  let mexe = false;
  for (const c of cenas) {
    if (!c.visivel) continue;
    const a = anima() ? c.alvo() : 1;
    const d = c.v === null ? a : c.v + (a - c.v) * (1 - Math.exp(-dt / 105));
    const quieto = Math.abs(a - d) < 0.0002, novo = quieto ? a : d;
    if (novo !== c.v || c.sujo) { c.v = novo; c.sujo = false; c.pintar(novo); }
    if (!quieto) mexe = true;
  }
  if (mexe) acordar();
}
export function acordar() { if (!quadro) { if (performance.now() - antes > 60) antes = performance.now(); quadro = requestAnimationFrame(passo); } }
export function redesenhar() { cenas.forEach((c) => { c.sujo = true; }); acordar(); }
addEventListener("scroll", acordar, { passive: true });
addEventListener("resize", redesenhar);
document.addEventListener("themechange", redesenhar);
