// Candeia: do endereço anotado até o ponto no mapa
import { FOLHA, desenhaMapa, escalaMapa, mapaDobrado } from "./mapa.js";
import { mesaDe } from "./roteiro.js";
import { GEOMETRIA } from "../dados/geometria.js";
import { TINTAS, corDaSombra } from "../nucleo/cores.js";
import { alfinete, retangulo, texto, traco } from "../nucleo/desenho.js";
import { PI, acelera, fase, freia, limita, mistura, suave, trecho } from "../nucleo/numeros.js";
import { altura, ctx, estreito, largura } from "../nucleo/palco.js";

export function descidaAteARua(t, o = {}) {
  const L = 4.4;
  const eF =
    escalaMapa *
    Math.min(
      estreito ? 1.8 : 1.5,
      (largura * 0.62) / (FOLHA.w / 3) / escalaMapa,
      (altura * 0.92) / (FOLHA.h / 2) / escalaMapa,
    ); // capa grande enquanto fechado
  const cx = largura / 2,
    cy = altura / 2;
  if (t < 2.15) {
    const a = fase(t, 0.75, 1.35),
      b = fase(t, 1.2, 1.65),
      c = fase(t, 1.55, 2.1);
    const e = mistura(eF, escalaMapa, fase(t, 0.8, 1.7));
    mapaDobrado(
      o.x ?? cx,
      o.y ?? cy,
      e * (o.s ?? 1),
      a,
      b,
      c,
      (o.r ?? 0) + mistura(-0.035, 0, fase(t, 0.6, 1.6)),
      o.alto ?? 6,
    );
  } else {
    const e0 = escalaMapa,
      e1 = ((0.05 * Math.min(largura, altura)) / 17) * (estreito ? 1 : 0.9),
      z = fase(t, 2.2, 3.35),
      e = Math.exp(mistura(Math.log(e0), Math.log(e1), z));
    const px = cx - (FOLHA.x0 + FOLHA.w / 2) * e0,
      py = cy - (FOLHA.y0 + FOLHA.h / 2) * e0,
      k = (1 - e0 / e) / (1 - e0 / e1),
      tx = cx,
      ty = altura * (estreito ? 0.56 : 0.53),
      ox = mistura(px, tx, k),
      oy = mistura(py, ty, k);
    ctx.save();
    const an = o.sai || 0;
    ctx.translate(-an * largura * 1.06, 0);
    ctx.beginPath();
    ctx.rect(-2, -2, largura + 4, altura + 4);
    ctx.clip();
    if (e < e0 * 3) {
      retangulo(FOLHA.x0 * e + ox + 6, FOLHA.y0 * e + oy + 9, FOLHA.w * e, FOLHA.h * e, corDaSombra());
    }
    ctx.save();
    desenhaMapa(e, ox, oy);
    ctx.restore();
    // a busca: a cidade é cercada, a avenida acende e só então os números aparecem
    {
      const c1 = trecho(t, 2.18, 2.7);
      if (c1 > 0 && c1 < 1) {
        ctx.globalAlpha = Math.min(1, c1 * 5, (1 - c1) * 4);
        ctx.beginPath();
        ctx.arc(ox, oy, mistura(Math.min(largura, altura) * 0.42, 22, suave(c1)), 0, 7);
        ctx.strokeStyle = TINTAS.sol;
        ctx.lineWidth = 5;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
      const c2 = trecho(t, 2.82, 3.3),
        fo = 1 - trecho(t, 3.7, 4);
      if (c2 > 0 && fo > 0) {
        const L = GEOMETRIA.avenidaT63[0],
          n = c2 * (L.length - 1),
          q = [];
        for (let i = 0; i <= n; i++) q.push([ox + L[i][0] * e, oy + L[i][1] * e]);
        const j = Math.floor(n),
          u = n - j;
        if (L[j + 1])
          q.push([ox + mistura(L[j][0], L[j + 1][0], u) * e, oy + mistura(L[j][1], L[j + 1][1], u) * e]);
        ctx.globalAlpha = 0.75 * fo;
        traco(q, TINTAS.sol, Math.max(5, 13 * e));
        ctx.globalAlpha = 1;
      }
    }
    if (1 / e < 3) {
      const n = trecho(1 / e, 3, 1.6),
        f = estreito ? 14 : 19;
      ctx.globalAlpha = n;
      for (const [s, x, y, r] of GEOMETRIA.nomesDasRuas) {
        let [xx, yy, rr] = [x, y, r];
        if (s == "Av. T-63") {
          xx = -95;
          yy = 6.6;
          rr = -0.01;
        }
        const X = ox + xx * e,
          Y = oy + yy * e;
        if (rr > PI / 2) rr -= PI;
        if (rr < -PI / 2) rr += PI;
        ctx.save();
        ctx.translate(X, Y);
        ctx.rotate(rr);
        texto(s, 0, f * 0.36, f * (s[0] == "A" ? 1.08 : 0.86), {
          p: 700,
          a: "center",
          c: TINTAS.roxo,
        });
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    }
    // resultado: candeia 1.4.1 para "av t63 1200", bairro "setor bueno". O ponto fica 5 m ao sul do centro da
    // folha, e a margem cobre cerca de 80% dos erros medidos, não todos
    const MARGEM = 63,
      py1200 = oy + 5.3 * e;
    const r = fase(t, 3.35, 3.7, freia);
    if (r > 0) {
      ctx.beginPath();
      ctx.arc(ox, py1200, MARGEM * e * r, 0, 7);
      ctx.fillStyle = "rgba(255,192,46,.3)";
      ctx.fill();
      ctx.strokeStyle = "#c98a12";
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    [
      [-21, 7, "1196", -1],
      [10, 5, "1202", 1],
    ].forEach(([x, y, n, d], i) => {
      const v = fase(t, 3.3 + i * 0.1, 3.48 + i * 0.1, freia);
      if (v <= 0) return;
      const X = ox + x * e,
        Y = oy + y * e,
        f = estreito ? 17 : 23;
      ctx.beginPath();
      ctx.arc(X, Y, 5 * v, 0, 7);
      ctx.fillStyle = TINTAS.roxo;
      ctx.fill();
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.globalAlpha = v;
      const lx = X + d * f * 1.5,
        ly = Y + f * 2.1;
      traco(
        [
          [X, Y + 6],
          [lx, ly - f],
        ],
        TINTAS.roxo,
        1.4,
      );
      texto(n, lx, ly, f, {
        p: 800,
        a: "center",
        c: TINTAS.tinta,
        h: "#fff",
      });
      ctx.globalAlpha = 1;
    });
    const p = trecho(t, 3.42, 3.72);
    if (p > 0) {
      const q = estreito ? 1 : 1.35,
        y = py1200 - (1 - freia(p)) * altura * 0.5;
      alfinete(ox, y, q);
      if (p >= 1 || p > 0.8) {
        const v = trecho(t, 3.7, 3.85);
        ctx.globalAlpha = v;
        texto(`margem de ${MARGEM} m`, ox, py1200 - MARGEM * e - (estreito ? 8 : 12), estreito ? 14 : 18, {
          p: 700,
          a: "center",
          h: "#fff",
        });
        ctx.globalAlpha = 1;
      }
    }
    ctx.restore();
  }
}

export const ABERTURA_CANDEIA = 1.1;

// Candeia: por que não usar uma API, e a busca passo a passo
const MOTIVOS = [
  ["cobra por consulta", -0.3, -0.3, "#fdfcff", -0.1],
  ["exige chave", 0.33, -0.08, "#ffc02e", 0.08],
  ["leva o dado para fora", -0.2, 0.27, "#d9cbfa", 0.05],
];

function motivos(t) {
  MOTIVOS.forEach(([s, x, y, c, r], i) => {
    const e = fase(t, 0.02 + i * 0.13, 0.24 + i * 0.13, freia),
      o = fase(t, 0.86 + i * 0.05, 1.12 + i * 0.05, acelera);
    if (e <= 0 || o >= 1) return;
    const q = estreito ? 1 : 1.4;
    ctx.font = `800 ${17 * q}px Archivo`;
    ctx.fontStretch = "semi-condensed";
    const w = ctx.measureText(s).width + 48 * q,
      h = 40 * q,
      m = Math.min(largura, altura * 1.1);
    const X = limita(largura / 2 + x * m, w / 2 + 8, largura - w / 2 - 8),
      Y = altura / 2 + y * altura * 1.05;
    ctx.save();
    ctx.translate(X + o * (x < 0 ? -1 : 1) * largura * 0.9, mistura(-altura * 0.2, Y, e) + o * 40);
    ctx.rotate(r + (1 - e) * 0.6 + o * (x < 0 ? -0.5 : 0.5));
    const d = () => {
      ctx.beginPath();
      ctx.moveTo(-w / 2, 0);
      ctx.lineTo(-w / 2 + 16 * q, -h / 2);
      ctx.lineTo(w / 2, -h / 2);
      ctx.lineTo(w / 2, h / 2);
      ctx.lineTo(-w / 2 + 16 * q, h / 2);
      ctx.closePath();
    };
    ctx.save();
    ctx.translate(5, 8);
    d();
    ctx.fillStyle = corDaSombra();
    ctx.fill();
    ctx.restore();
    d();
    ctx.fillStyle = c;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-w / 2 + 17 * q, 0, 4.5 * q, 0, 7);
    ctx.fillStyle = mesaDe(1);
    ctx.fill();
    texto(s, -w / 2 + 30 * q, 6 * q, 17 * q, {
      p: 800,
      e: "semi-condensed",
    });
    ctx.restore();
  });
}

const PASSOS = [
  [2.2, "“av t63” vira Avenida T 63"],
  [2.62, "só as ruas de Goiânia"],
  [2.92, "T 63, no Setor Bueno"],
  [3.32, "1200: entre 1196 e 1202"],
];

// a fita de busca é HTML por cima do desenho, para não inclinar junto com o mapa
const fita = document.querySelector(".fita");

let passoAtual = -1;

export function mostraPasso(t) {
  const n = t === null ? -1 : PASSOS.findLastIndex((p) => t >= p[0]);
  if (n === passoAtual) return;
  const sobe_ = n > passoAtual;
  passoAtual = n;
  fita.classList.toggle("on", n >= 0);
  if (n < 0) return;
  const b = fita.querySelector("b");
  b.textContent = PASSOS[n][1];
  b.style.animation = "none";
  void b.offsetWidth;
  b.style.animation = "";
  b.style.setProperty("--d", sobe_ ? "100%" : "-100%");
  fita.querySelectorAll("i").forEach((x, i) => x.classList.toggle("ok", i <= n));
}

export function candeiaCena(t) {
  descidaAteARua(t - ABERTURA_CANDEIA);
  if (t < 1.4) motivos(t);
}
