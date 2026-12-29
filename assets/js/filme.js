// Filme da Locadora: oito pedidos disputam um carro. Tudo é função da rolagem (p de 0 a 1), então volta igual.
import { anima, trecho, suave, mix } from "./rolagem.js";

const VAO = 250; // distância entre as placas abertas
const NIVEL = { tela: 0, api: 1, banco: 2, serv: 3 };
// Câmera: inclinação, giro, escala, foco no mundo (x, y, camada) e posição na tela (fração da largura e da altura)
const LARGO = [
  { p: 0, rx: 56, rz: -40, s: 0.72, f: [0, 0, 0.1], o: [0.225, 0.075] },
  { p: 0.1, rx: 0, rz: 0, s: 0.97, f: [0, 0, 0], o: [0, 0.085] },
  { p: 0.22, rx: 0, rz: 0, s: 0.97, f: [0, 0, 0], o: [0, 0.085] },
  { p: 0.34, rx: 57, rz: -40, s: 0.76, f: [0, 0, 0.9], o: [0.21, 0.06] },
  { p: 0.44, rx: 57, rz: -40, s: 0.76, f: [0, 0, 0.9], o: [0.21, 0.06] },
  { p: 0.54, rx: 44, rz: -24, s: 0.8, f: [0, 20, 2], o: [0.19, 0.07] },
  { p: 0.66, rx: 44, rz: -24, s: 0.8, f: [0, 20, 2], o: [0.19, 0.07] },
  { p: 0.76, rx: 50, rz: -34, s: 0.72, f: [0, 0, 0.7], o: [0.2, 0.06] },
  { p: 0.84, rx: 50, rz: -34, s: 0.72, f: [0, 0, 0.7], o: [0.2, 0.06] },
  { p: 0.92, rx: 58, rz: -42, s: 0.55, f: [0, 0, 1.5], o: [0.1, 0.04] },
  { p: 1, rx: 58, rz: -42, s: 0.55, f: [0, 0, 1.5], o: [0.1, 0.04] },
];
const ESTREITO = LARGO.map((k, i) => ({ ...k, ...[
  { s: 0.72, o: [0.03, 0.3] }, { s: 0.86, o: [0, -0.1] }, { s: 0.86, o: [0, -0.1] },
  { s: 0.7, o: [0, -0.08] }, { s: 0.7, o: [0, -0.08] }, { s: 0.78, o: [0, -0.1] }, { s: 0.78, o: [0, -0.1] },
  { s: 0.7, o: [0, -0.1] }, { s: 0.7, o: [0, -0.1] }, { s: 0.49, o: [-0.155, -0.2] }, { s: 0.49, o: [-0.155, -0.2] }][i] }));

// Só escreve no estilo o que mudou: variável em elemento alto recalcula o estilo de tudo abaixo dele
const dito = new WeakMap();
function por(el, n, v) { let m = dito.get(el); if (!m) dito.set(el, m = {}); v = String(v); if (m[n] !== v) { m[n] = v; el.style.setProperty(n, v); } }

export function filme(sec) {
  const $ = (s) => sec.querySelector(s);
  const palco = $(".palco"), cx3d = $(".cena3d");
  const placas = Object.fromEntries(Object.keys(NIVEL).map((n) => [n, $(`.placa.${n}`)]));
  sec.querySelectorAll(".mod").forEach((m, i) => { m.style.left = `${55 + (i % 3) * 344}px`; m.style.top = `${45 + Math.floor(i / 3) * 215}px`; });
  const status = $(".alvo .st"), mod = $(".ct");
  const caixa = $(".pedidos");
  const BOTAO = [40, 228], LINHA = [80, 62];
  const pedidos = Array.from({ length: 8 }, (_, i) => {
    const el = document.createElement("div"); el.className = "pedido";
    el.innerHTML = '<i></i><b></b><svg viewBox="0 0 24 24"><path d="M5 2l14 11-6 1 4 7-3 1.500-4-7-5 4z"/></svg>';
    caixa.append(el);
    const a = (i / 8) * Math.PI * 2 + 0.5;
    return { el, b: el.querySelector("b"), i, vence: i === 3,
      longe: [BOTAO[0] + Math.cos(a) * 430, BOTAO[1] - 170 + Math.sin(a) * 270], perto: [BOTAO[0] + Math.cos(a) * 26, BOTAO[1] + Math.sin(a) * 20],
      fila: [LINHA[0] - 330 + i * 94, LINHA[1] + 128] };
  });
  const etiquetas = [...sec.querySelectorAll(".etiquetas li")];
  const abre = $(".abre"), final = $(".final"), falas = [...sec.querySelectorAll(".falas li")];
  const janelas = [[0.115, 0.14, 0.2, 0.235], [0.31, 0.35, 0.43, 0.465], [0.51, 0.545, 0.645, 0.68], [0.73, 0.765, 0.835, 0.865]];
  const mostrar = (el, o, sobe = 1) => { por(el, "--o", o.toFixed(3)); por(el, "--vis", o > 0.02 ? "visible" : "hidden"); por(el, "--dy", `${((1 - o) * 36 * sobe).toFixed(1)}px`); };

  return (p) => {
    const vivo = anima(), W = cx3d.clientWidth, H = cx3d.clientHeight, estreito = W <= 960;
    const chaves = estreito ? ESTREITO : LARGO;
    const u = !vivo ? Math.min(W / 900, H / 760) : estreito ? Math.min(W / 1240, H / 1750) * 1.28 : Math.min(W / 1440, H / 900);
    let i = 1; while (i < chaves.length - 1 && p > chaves[i].p) i++;
    const a = chaves[i - 1], b = chaves[i], t = suave(trecho(p, a.p, b.p));
    const k = (n) => mix(a[n], b[n], t), v = (n, j) => mix(a[n][j], b[n][j], t);
    const aberto = suave(trecho(p, 0.24, 0.35));
    const vao = mix(26, VAO, aberto), z = (n) => -n * vao;
    const camera = `translate(${(vivo ? v("o", 0) * W : 0).toFixed(2)}px, ${(vivo ? v("o", 1) * H : 0).toFixed(2)}px) scale(${(k("s") * u).toFixed(4)}) rotateX(${k("rx").toFixed(3)}deg) rotateZ(${k("rz").toFixed(3)}deg) translate3d(${-v("f", 0)}px, ${-v("f", 1)}px, ${(v("f", 2) * vao).toFixed(1)}px)`;
    // As placas de cima saem da frente para a câmera ver a que está trabalhando
    const sobeTela = suave(trecho(p, 0.33, 0.39)) * 190 + suave(trecho(p, 0.45, 0.53)) * 1500, sobeApi = suave(trecho(p, 0.46, 0.54)) * 1300;
    const desce = 1 - suave(trecho(p, 0.665, 0.76)), extra = { tela: sobeTela * desce, api: sobeApi * desce, banco: 0, serv: 0 };
    for (const n in placas) placas[n].style.transform = `${camera} translateZ(${(z(NIVEL[n]) + extra[n]).toFixed(1)}px)`;
    por(sec, "--ab", mix(0.12, 1, aberto).toFixed(3));

    // Pedidos: convergem no botão, descem à API, param no banco. Um passa, sete voltam.
    const junta = suave(trecho(p, 0.1, 0.2));
    const topoApi = z(1) + 124, topoBanco = z(2) + 8;
    for (const q of pedidos) {
      const at = q.i * 0.006;
      const d1 = suave(trecho(p, 0.33 + at, 0.4 + at)), d2 = suave(trecho(p, 0.45 + at, 0.53 + at)), volta = suave(trecho(p, (q.vence ? 0.67 : 0.685) + at, (q.vence ? 0.765 : 0.785) + at));
      const naLinha = q.vence ? suave(trecho(p, 0.545, 0.575)) : 0;
      let x = mix(q.longe[0], q.perto[0], junta), y = mix(q.longe[1], q.perto[1], junta), alt = 5;
      const ang = q.i - 3.5;
      x = mix(x, ang * 30, d1); y = mix(y, 212, d1); alt = mix(alt, topoApi, d1);
      x = mix(x, q.vence ? mix(q.fila[0], LINHA[0], naLinha) : q.fila[0], d2); y = mix(y, q.vence ? mix(q.fila[1], LINHA[1], naLinha) : q.fila[1], d2); alt = mix(alt, topoBanco, d2);
      const fim = q.vence ? [BOTAO[0], BOTAO[1] - 60] : [-430 + q.i * 124, -120];
      x = mix(x, fim[0], volta); y = mix(y, fim[1], volta); alt = mix(alt, 10, volta);
      const vel = Math.sin(Math.PI * d1) * 120 + Math.sin(Math.PI * d2) * 150 + Math.sin(Math.PI * volta) * 190;
      q.el.style.transform = `${camera} translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${alt.toFixed(1)}px)`;
      por(q.el, "--rastro", (volta > 0 ? 0 : vel).toFixed(0));
      // Entre quais placas o pedido está agora
      q.el.style.zIndex = alt > z(0) + extra.tela - 2 ? 4 : alt > z(1) + extra.api ? 3 : 2;
      const cod = p < 0.635 ? "" : q.vence ? "201" : "409"; if (q.b.textContent !== cod) q.b.textContent = cod;
      por(q.el, "--cor", q.vence || p < 0.635 ? "var(--luz)" : "#ff5a4f");
      por(q.el, "--seta", (1 - trecho(p, 0.24, 0.3)).toFixed(2));
      q.el.style.opacity = trecho(p, 0.085 + q.i * 0.004, 0.11 + q.i * 0.004) * (1 - trecho(p, 0.86, 0.9));
    }
    por(sec, "--mira", trecho(p, 0.18, 0.205) * (1 - trecho(p, 0.3, 0.33)));
    por(sec, "--ct", (Math.sin(Math.PI * trecho(p, 0.36, 0.54))).toFixed(3));
    por(sec, "--trava", suave(trecho(p, 0.565, 0.595)).toFixed(3));
    const st = p > 0.61 ? "ALUGADO" : "DISPONIVEL"; if (status.textContent !== st) status.textContent = st;

    mostrar(abre, 1 - trecho(p, 0.025, 0.06), -1);
    falas.forEach((f, j) => { const [e0, e1, s0, s1] = janelas[j]; mostrar(f, trecho(p, e0, e1) * (1 - trecho(p, s0, s1)), p > s0 ? -1 : 1); });
    const fo = trecho(p, 0.89, 0.94); mostrar(final, fo);
    // Etiquetas presas à quina direita de cada placa
    const et = trecho(p, 0.92, 0.96); por(sec, "--et", et.toFixed(2));
    if (et > 0) { const R = palco.getBoundingClientRect(); etiquetas.forEach((l) => { const r = placas[l.dataset.l].getBoundingClientRect(); l.style.transform = `translate(${(r.right - R.left + 6).toFixed(1)}px, ${(r.top - R.top + r.height * 0.42).toFixed(1)}px)`; }); }
  };
}
