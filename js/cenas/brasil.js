// Brasil em pontos: 5.570 municípios que trocam de lugar para responder a perguntas
import { GEOMETRIA } from "../dados/geometria.js";
import { TINTAS } from "../nucleo/cores.js";
import {
  TOTAL_MUNICIPIOS,
  contornoBrasil,
  divisasBrasil,
  pontosMunicipios,
  valoresMunicipios,
} from "../nucleo/dados.js";
import { retangulo, texto, traco } from "../nucleo/desenho.js";
import { PI, mistura, suave, trecho } from "../nucleo/numeros.js";
import { altura, ctx, defineCtx, estreito, largura, ponteiro } from "../nucleo/palco.js";

const ESTADOS = GEOMETRIA.estados
  .map((u, i) => ({
    i,
    s: u[0],
    n: u[1],
    v: u[2],
  }))
  .sort((a, b) => b.v - a.v);

ESTADOS.forEach((u, i) => (u.o = i));

const ordemDoEstado = [];

ESTADOS.forEach((u) => (ordemDoEstado[u.i] = u.o));

const sorte = (i) => ((Math.imul(i + 1, 2654435761) >>> 0) % 10007) / 10007;

const desvio = (i) => sorte(i) - 0.5;

export const faixaDeObra = Uint8Array.from(
  {
    length: TOTAL_MUNICIPIOS,
  },
  (_, i) => {
    const v = valoresMunicipios[i * 2 + 1];
    return v < 20 ? 0 : v < 45 ? 1 : v < 90 ? 2 : 3;
  },
);

const SEM_NUMERO = Math.round(TOTAL_MUNICIPIOS * 0.2282);

// posições das quatro formas, refeitas quando o palco muda
let formasProntas = null;

function formas() {
  const k = [largura, altura, document.fonts.check("900 20px Archivo")].join();
  if (formasProntas?.k === k) return formasProntas;
  // 1) número escrito com um ponto por município
  const c = document.createElement("canvas"),
    w = (c.width = 600),
    h = (c.height = 240),
    a = ctx;
  defineCtx(
    c.getContext("2d", {
      willReadFrequently: true,
    }),
  );
  texto("5.570", 300, 205, 235, {
    p: 900,
    e: "extra-condensed",
    a: "center",
    c: "#fff",
  });
  const im = ctx.getImageData(0, 0, w, h).data;
  defineCtx(a);
  let x0 = w,
    x1 = 0;
  const cheio = [];
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (im[(y * w + x) * 4 + 3] > 120) {
        cheio.push(x, y);
        x0 = Math.min(x0, x);
        x1 = Math.max(x1, x);
      }
  const nT = cheio.length / 2,
    q = Math.min((largura * 0.9) / (x1 - x0), (altura * 0.62) / 190),
    P = [0, 1, 2, 3].map(() => new Float32Array(TOTAL_MUNICIPIOS * 2));
  // espalha de forma regular: percorre os pixels em passo áureo
  for (let i = 0; i < TOTAL_MUNICIPIOS; i++) {
    const j = Math.floor(((i * 0.6180339887) % 1) * nT);
    P[0][i * 2] = largura / 2 + (cheio[j * 2] + sorte(i + 9) - (x0 + x1) / 2) * q;
    P[0][i * 2 + 1] = altura * 0.5 + (cheio[j * 2 + 1] + sorte(i + 77) - 122) * q;
  }
  // 2) mapa
  const bx = [-74 * 0.97, -34.6 * 0.97],
    by = [-5.4, 33.9],
    e = Math.min((largura * 0.95) / (bx[1] - bx[0]), (altura * 0.93) / (by[1] - by[0])),
    ox = largura / 2 - ((bx[0] + bx[1]) / 2) * e,
    oy = altura * 0.5 - ((by[0] + by[1]) / 2) * e;
  for (let i = 0; i < TOTAL_MUNICIPIOS; i++) {
    P[1][i * 2] = ox + pontosMunicipios[i][0] * e;
    P[1][i * 2 + 1] = oy + pontosMunicipios[i][1] * e;
  }
  // 3) uma fileira por estado
  const mw = Math.min(largura, 820),
    ex = (largura - mw) / 2,
    tl = altura * 0.075,
    al = (altura * 0.975 - tl) / 27,
    lx = ex + mw * 0.1,
    X = (v) => lx + (Math.min(v, 200) / 200) * (ex + mw * 0.96 - lx);
  for (let i = 0; i < TOTAL_MUNICIPIOS; i++) {
    P[2][i * 2] = X(valoresMunicipios[i * 2 + 1]);
    P[2][i * 2 + 1] = tl + (ordemDoEstado[valoresMunicipios[i * 2]] + 0.5 + desvio(i) * 0.72) * al;
  }
  // 4) cada ponto vira 19 mil endereços: grade com a parte sem número acesa
  const gw = largura * 0.88,
    gh = altura * 0.86,
    cs = Math.round(Math.sqrt((TOTAL_MUNICIPIOS * gw) / gh)),
    ps = gw / cs,
    ls = Math.ceil(TOTAL_MUNICIPIOS / cs),
    gy = (altura - ls * ps) / 2;
  const lug = [...Array(TOTAL_MUNICIPIOS).keys()].sort((a, b) => P[2][a * 2 + 1] - P[2][b * 2 + 1]);
  const po = new Int32Array(TOTAL_MUNICIPIOS);
  lug.forEach((i, n) => (po[i] = n));
  for (let i = 0; i < TOTAL_MUNICIPIOS; i++) {
    const n = po[i];
    P[3][i * 2] = (largura - gw) / 2 + ((n % cs) + 0.5) * ps;
    P[3][i * 2 + 1] = gy + (((n / cs) | 0) + 0.5) * ps;
  }
  return (formasProntas = {
    k,
    P,
    ox,
    oy,
    e,
    tl,
    al,
    lx,
    X,
    mw,
    ex,
    po,
    ps,
    gy,
    ls,
    cs,
  });
}

const LUZES = ["#6b55a8", "#d39a3c", "#ffc02e", "#ffe08a", "#b9a6e6", "#c2313f"];

export function luzesDoBrasil(t, o = {}) {
  const f = formas(),
    { P } = f,
    rr = Math.max(0.8, Math.min(largura, altura * 0.95) / 400);
  const T1 = [-0.42, 0.95, 2.0, 3.05],
    D1 = 0.75; // início de cada mudança
  const k = T1.map((a) => trecho(t, a, a + D1));
  let a = -1;
  for (let i = 0; i < 4; i++) if (t >= T1[i]) a = i;
  const p = a < 0 ? 0 : k[a];
  const org = o.origem || {
      x: largura / 2,
      y: altura / 2,
      s: 1,
      r: 0,
    },
    co = Math.cos(org.r),
    se = Math.sin(org.r),
    rf = ponteiro.f,
    R2 = estreito ? 58 : 84;
  // contorno do país
  const m = Math.min(trecho(k[1], 0.35, 1), 1 - trecho(k[2], 0, 0.35));
  if (m > 0) {
    ctx.save();
    ctx.globalAlpha = m;
    ctx.translate(f.ox, f.oy);
    ctx.scale(f.e, f.e);
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#3b2b68";
    ctx.lineWidth = 0.8 / f.e;
    ctx.stroke(divisasBrasil);
    ctx.strokeStyle = "#7f5bd6";
    ctx.lineWidth = 1.3 / f.e;
    ctx.stroke(contornoBrasil);
    ctx.restore();
  }
  const s = Math.min(trecho(k[2], 0.55, 1), 1 - trecho(k[3], 0, 0.3));
  if (s > 0) {
    ctx.save();
    ctx.globalAlpha = s;
    const { tl, al, lx, X, ex, mw } = f;
    ESTADOS.forEach((u, i) => {
      const y = tl + (i + 0.5) * al,
        d = u.s == "BA" || u.s == "GO";
      if (i % 2 == 0) retangulo(ex + mw * 0.02, y - al / 2, mw * 0.94, al, "#1b1430");
      texto(u.s, lx - mw * 0.018, y + al * 0.3, al * 0.84, {
        a: "right",
        p: d ? 900 : 600,
        c: d ? TINTAS.sol : TINTAS.lil,
      });
    });
    [0, 50, 100, 150, 200].forEach((v) => {
      traco(
        [
          [X(v), tl],
          [X(v), tl + 27 * al],
        ],
        "#3b2b68",
        0.8,
      );
      texto(v == 200 ? "200+" : String(v), X(v), tl - al * 0.4, al * 0.74, {
        a: v == 200 ? "right" : "center",
        c: TINTAS.lil,
        p: 500,
      });
    });
    ctx.restore();
  }
  {
    const h = a < 0 ? 1 : 1 - trecho(p, 0, 0.3);
    if (h > 0) {
      ctx.globalAlpha = h;
      ctx.beginPath();
      ctx.arc(org.x, org.y, 2.6 + 4 * (1 - h), 0, 7);
      ctx.fillStyle = "#ffe08a";
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }
  const bald = [[], [], [], [], [], []],
    E = Math.ceil(1);
  for (let i = 0; i < TOTAL_MUNICIPIOS; i++) {
    const at = sorte(i * 3 + 1),
      l = suave(trecho(p, at * 0.38, at * 0.38 + 0.62));
    let x0, y0, x1, y1, r0, r1, q0, q1;
    const base = [1.02, [0.62, 0.95, 1.4, 2.05][faixaDeObra[i]], 1.0, Math.min(f.ps * 0.36, 2.3 * rr) / rr];
    if (a <= 0) {
      const ex = (((i * 0.7548776662) % 1) - 0.5) * 330 * org.s,
        ey = (((i * 0.569840291) % 1) - 0.5) * 172 * org.s;
      x0 = org.x + ex * co - ey * se;
      y0 = org.y + ex * se + ey * co;
      q0 = i % 4 ? 1 : 2;
      r0 = 0.55 / rr;
    } else {
      x0 = P[a - 1][i * 2];
      y0 = P[a - 1][i * 2 + 1];
      r0 = base[a - 1];
      q0 = a - 1 == 0 ? 2 : faixaDeObra[i];
    }
    const c = Math.max(0, a);
    x1 = P[c][i * 2];
    y1 = P[c][i * 2 + 1];
    r1 = base[c];
    q1 = c == 0 ? 2 : c == 3 ? (f.po[i] >= TOTAL_MUNICIPIOS - SEM_NUMERO ? 2 : 0) : faixaDeObra[i];
    const z = Math.sin(l * PI) * (at - 0.5) * 0.34,
      dx = x1 - x0,
      dy = y1 - y0;
    let x = x0 + dx * l - dy * z,
      y = y0 + dy * l + dx * z,
      r = mistura(r0, r1, l) * rr;
    if (rf > 0.01) {
      const ux = x - ponteiro.x,
        uy = y - ponteiro.y,
        d = Math.hypot(ux, uy);
      if (d < R2 && d > 0.01) {
        const k = (1 - d / R2) * rf;
        x += (ux / d) * k * 30;
        y += (uy / d) * k * 30;
        r *= 1 + k * 0.7;
      }
    }
    bald[l < 0.5 ? q0 : q1].push(x, y, r);
  }
  bald.forEach((b, q) => {
    ctx.beginPath();
    for (let i = 0; i < b.length; i += 3) {
      ctx.moveTo(b[i] + b[i + 2], b[i + 1]);
      ctx.arc(b[i], b[i + 1], b[i + 2], 0, 7);
    }
    ctx.fillStyle = LUZES[q];
    ctx.fill();
  });
  const s4 = trecho(k[3], 0.85, 1);
  if (s4 > 0) {
    const y = f.gy + f.ls * f.ps - (SEM_NUMERO / f.cs / 2) * f.ps,
      q = Math.min(largura * 0.13, 64);
    ctx.globalAlpha = s4;
    texto("22,8% sem número", largura / 2, y + q * 0.34, q, {
      p: 900,
      e: "extra-condensed",
      a: "center",
      c: "#fff",
      h: "#0f0a1b",
      hl: q * 0.3,
    });
    ctx.globalAlpha = 1;
  }
  const s2 = Math.min(trecho(k[2], 0.85, 1), 1 - trecho(k[3], 0, 0.2));
  if (s2 > 0) {
    ctx.globalAlpha = s2;
    const { tl, al, X } = f;
    ESTADOS.forEach((u, i) => {
      const y = tl + (i + 0.5) * al;
      traco(
        [
          [X(u.v), y - al * 0.26],
          [X(u.v), y + al * 0.26],
        ],
        "#fff",
        2.4,
      );
    });
    [
      ["BA", "67,9"],
      ["GO", "35,4"],
    ].forEach(([s, n]) => {
      const u = ESTADOS.find((u) => u.s == s),
        y = tl + (u.o + 0.5) * al;
      texto(n, X(u.v) + al * 0.35, y + al * 0.36, al, {
        p: 800,
        c: "#fff",
        h: "#0f0a1b",
        hl: al * 0.4,
      });
    });
    ctx.globalAlpha = 1;
  }
}
