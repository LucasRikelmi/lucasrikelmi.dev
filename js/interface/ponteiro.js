// O desenho responde ao ponteiro: folhas se erguem, a mesa inclina e a chama segue o cursor
import { luz } from "../cenas/roteiro.js";
import { definePrecisaPintar, filme, lona, pedeQuadro, tela } from "./rolagem.js";
import { vaiPara } from "./viagem.js";
import { limita } from "../nucleo/numeros.js";
import {
  ELEVACAO,
  altura,
  alvos,
  defineEmDestaque,
  emDestaque,
  largura,
  ponteiro,
  semMovimento,
  tema,
} from "../nucleo/palco.js";

export let inclinacao = "";

const inclina = {
  x: 0,
  y: 0,
  ax: 0,
  ay: 0,
};

const achaAlvo = (x, y) => {
  for (let i = alvos.length - 1; i >= 0; i--) {
    const o = alvos[i],
      c = Math.cos(-o.r),
      s = Math.sin(-o.r),
      a = x - o.x,
      b = y - o.y;
    if (Math.abs(a * c - b * s) < o.w / 2 && Math.abs(a * s + b * c) < o.h / 2) return o;
  }
};

const pontoNaTela = (e) => {
  const r = tela.getBoundingClientRect();
  return [e.clientX - r.left, e.clientY - r.top];
};

export function reage(dt) {
  let m = false;
  const k = 1 - Math.exp(-dt / 90),
    vai = (o, c, a) => {
      const d = a - o[c];
      if (Math.abs(d) < 0.004) {
        o[c] = a;
        return;
      }
      o[c] += d * k;
      m = true;
    };
  vai(ponteiro, "f", ponteiro.a);
  vai(inclina, "x", inclina.ax);
  vai(inclina, "y", inclina.ay);
  const ks = new Set([...Object.keys(ELEVACAO), ...alvos.map((o) => o.k)]);
  ks.forEach((n) => {
    ELEVACAO[n] ??= 0;
    vai(ELEVACAO, n, emDestaque == n ? 1 : 0);
  });
  inclinacao =
    inclina.x || inclina.y
      ? ` rotateY(${(inclina.x * 2.2).toFixed(2)}deg) rotateX(${(-inclina.y * 1.6).toFixed(2)}deg)`
      : "";
  return m;
}

// a chama segue o dedo ou o mouse e treme um pouco
let voltaDaLuz = 0;

let quadroDaChama = 0;

export function treme() {
  cancelAnimationFrame(quadroDaChama);
  let u = 0;
  const f = (t) => {
    if (tema != "candeia") return;
    quadroDaChama = requestAnimationFrame(f);
    if (t - u < 45 || document.hidden || filme.getBoundingClientRect().bottom < 80) return;
    u = t;
    luz.x += (luz.ax - luz.x) * 0.22;
    luz.y += (luz.ay - luz.y) * 0.22;
    luz.f = 1 + 0.022 * Math.sin(t / 170) + 0.018 * Math.sin(t / 67);
    definePrecisaPintar(true);
    pedeQuadro();
  };
  quadroDaChama = requestAnimationFrame(f);
}

export function iniciaPonteiro() {
  tela.addEventListener(
    "pointermove",
    (e) => {
      const [x, y] = pontoNaTela(e);
      ponteiro.x = x;
      ponteiro.y = y;
      ponteiro.a = 1;
      if (e.pointerType == "mouse") {
        defineEmDestaque(achaAlvo(x, y)?.k || null);
        lona.style.cursor = emDestaque ? "pointer" : "";
        if (!semMovimento) {
          inclina.ax = (x / largura - 0.5) * 2;
          inclina.ay = (y / altura - 0.5) * 2;
        }
      }
      definePrecisaPintar(true);
      pedeQuadro();
    },
    {
      passive: true,
    },
  );
  ["pointerleave", "pointercancel", "pointerup"].forEach((n) =>
    tela.addEventListener(n, (e) => {
      if (n == "pointerup" && e.pointerType == "mouse") return;
      ponteiro.a = 0;
      defineEmDestaque(null);
      inclina.ax = inclina.ay = 0;
      pedeQuadro();
    }),
  );
  tela.addEventListener("click", (e) => {
    const o = achaAlvo(...pontoNaTela(e));
    if (!o) return;
    typeof o.f == "function" ? o.f() : vaiPara(o.f);
  });
  addEventListener(
    "pointermove",
    (e) => {
      if (!e.movementX && !e.movementY) return;
      const r = tela.getBoundingClientRect();
      luz.ax = limita((e.clientX - r.left) / r.width);
      luz.ay = limita((e.clientY - r.top) / r.height);
      clearTimeout(voltaDaLuz);
      voltaDaLuz = setTimeout(
        () => {
          luz.ax = 0.5;
          luz.ay = 0.45;
        },
        e.pointerType == "mouse" ? 4000 : 900,
      );
    },
    {
      passive: true,
    },
  );
}
