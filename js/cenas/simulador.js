// Simulador: a CPU leva uma caixa por viagem, o DMA leva quatro. Os tempos vêm do simulador RV32
import { GEOMETRIA } from "../dados/geometria.js";
import { escolheAposta } from "../interface/aposta.js";
import { TINTAS, corDaSombra } from "../nucleo/cores.js";
import { manuscrito, retangulo, texto, traco } from "../nucleo/desenho.js";
import { PI, fase, limita, milhar, mistura, suave, trecho } from "../nucleo/numeros.js";
import { ELEVACAO, altura, ctx, largura, registraAlvo, tema } from "../nucleo/palco.js";

const caixaDeMemoria = (x, y, l, c = "#ffc02e") => {
  retangulo(x, y, l, l, c, l * 0.12);
  ctx.fillStyle = "rgba(29,21,51,.28)";
  ctx.fillRect(x + l * 0.42, y, l * 0.16, l);
};

function moto(x, y, s, r, carga) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(r);
  ctx.scale(s, s); // frente para a direita
  ctx.save();
  ctx.translate(2, 4);
  ctx.beginPath();
  ctx.roundRect(-34, -9, 68, 18, 9);
  ctx.fillStyle = corDaSombra();
  ctx.fill();
  ctx.restore();
  retangulo(-36, -4, 20, 8, TINTAS.tinta, 4);
  retangulo(20, -4, 19, 8, TINTAS.tinta, 4);
  ctx.beginPath();
  ctx.moveTo(-22, -7);
  ctx.bezierCurveTo(-6, -10, 10, -9, 24, -4);
  ctx.lineTo(24, 4);
  ctx.bezierCurveTo(10, 9, -6, 10, -22, 7);
  ctx.closePath();
  ctx.fillStyle = TINTAS.lil;
  ctx.fill();
  ctx.strokeStyle = TINTAS.tinta;
  ctx.lineWidth = 1.8;
  ctx.stroke();
  traco(
    [
      [17, -15],
      [20, -9],
      [20, 9],
      [17, 15],
    ],
    TINTAS.tinta,
    3,
  );
  ctx.beginPath();
  ctx.ellipse(-2, 0, 9, 15, 0, 0, 7);
  ctx.fillStyle = TINTAS.roxo;
  ctx.fill();
  ctx.stroke();
  traco(
    [
      [2, -12],
      [17, -14],
    ],
    TINTAS.roxo,
    5,
  );
  traco(
    [
      [2, 12],
      [17, 14],
    ],
    TINTAS.roxo,
    5,
  );
  ctx.beginPath();
  ctx.arc(4, 0, 8.5, 0, 7);
  ctx.fillStyle = "#fff";
  ctx.fill();
  ctx.strokeStyle = TINTAS.tinta;
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(6.5, 0, 5, -1.2, 1.2);
  ctx.lineTo(6, 0);
  ctx.fillStyle = TINTAS.tinta;
  ctx.fill();
  if (carga) caixaDeMemoria(-33, -10, 20);
  else {
    ctx.strokeStyle = TINTAS.tinta;
    ctx.strokeRect(-32, -9, 18, 18);
  }
  ctx.restore();
}

function furgao(x, y, s, r, n) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(r);
  ctx.scale(s, s);
  ctx.save();
  ctx.translate(3, 6);
  ctx.beginPath();
  ctx.roundRect(-62, -27, 122, 54, 9);
  ctx.fillStyle = corDaSombra();
  ctx.fill();
  ctx.restore();
  [
    [-46, -30],
    [26, -30],
    [-46, 24],
    [26, 24],
  ].forEach(([a, b]) => retangulo(a, b, 20, 6, TINTAS.tinta, 2.5));
  ctx.strokeStyle = TINTAS.tinta;
  ctx.lineWidth = 2;
  retangulo(-62, -26, 86, 52, "#fff", 4);
  ctx.beginPath();
  ctx.roundRect(-62, -26, 86, 52, 4);
  ctx.stroke();
  retangulo(-57, -21, 76, 42, "#d9cbfa", 2);
  ctx.beginPath();
  ctx.moveTo(26, -26);
  ctx.lineTo(46, -25);
  ctx.bezierCurveTo(60, -22, 62, -10, 62, 0);
  ctx.bezierCurveTo(62, 10, 60, 22, 46, 25);
  ctx.lineTo(26, 26);
  ctx.closePath();
  ctx.fillStyle = "#fff";
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(38, -21);
  ctx.bezierCurveTo(47, -14, 47, 14, 38, 21);
  ctx.lineTo(31, 18);
  ctx.lineTo(31, -18);
  ctx.closePath();
  ctx.fillStyle = TINTAS.tinta;
  ctx.fill();
  retangulo(40, -31, 6, 7, TINTAS.tinta, 2);
  retangulo(40, 24, 6, 7, TINTAS.tinta, 2);
  for (let i = 0; i < n; i++) caixaDeMemoria(-55 + (i % 2) * 37, -19.5 + (i >> 1) * 20, 18.5);
  ctx.restore();
}

const copiadas = (v, c) => {
  let n = 0;
  while (n < 64 && v[n] <= c) n++;
  return n;
};

function corrida(t, o = {}) {
  const cic =
    t < 1.15
      ? mistura(0, 262, trecho(t, 0.05, 1.15))
      : mistura(262, 2760, Math.pow(trecho(t, 1.15, 2.25), 1.5));
  const dy = o.dy || 0,
    lw = Math.min(largura * 0.5, 300),
    x0 = largura / 2 - lw,
    e = Math.min(lw / 195, altura / 470),
    yT = altura * 0.17 + dy,
    yB = altura * 0.8 + dy,
    escuro = tema != "light",
    fg = escuro ? "#fdfcff" : TINTAS.tinta,
    pista = tema == "light" ? "#a9d2c1" : tema == "candeia" ? "#4b3518" : "#22493f";
  [0, 1].forEach((j) => {
    const cx = x0 + lw * (j + 0.5),
      v = j ? GEOMETRIA.simulador.vd : GEOMETRIA.simulador.vc,
      lote = j ? 4 : 1,
      n = copiadas(v, cic),
      fim = j ? 242 : 2760,
      l = 8.6 * e,
      vao = 10.2 * e,
      cols = 16,
      gx = cx - (cols * vao) / 2;
    retangulo(cx - 34 * e, yT, 68 * e, yB - yT, pista);
    ctx.setLineDash([11 * e, 11 * e]);
    traco(
      [
        [cx, yT + 34 * e],
        [cx, yB - 26 * e],
      ],
      escuro ? "rgba(255,255,255,.35)" : "rgba(255,255,255,.9)",
      2 * e,
    );
    ctx.setLineDash([]);
    texto(j ? "DMA" : "CPU", gx, yT - 31 * e, 33 * e, {
      p: 900,
      e: "extra-condensed",
      c: fg,
    });
    texto(j ? "furgão, 4 por vez" : "moto, 1 por vez", gx + 16 * vao, yT - 33 * e, 11.5 * e, {
      p: 600,
      a: "right",
      c: fg,
    });
    // viagem atual
    const b = Math.min(64 / lote - 1, Math.floor(n / lote)),
      acab = n >= 64,
      ini = b ? v[b * lote - 1] : j ? 62 : 40,
      che = v[b * lote],
      u = acab ? 1 : trecho(cic, ini, che),
      carr = u > 0.46 || acab;
    const saiu = acab ? 64 : u > 0.46 ? (b + 1) * lote : b * lote;
    // baias
    [
      [yT - 24 * e, 0],
      [yB, 1],
    ].forEach(([y, q]) => {
      retangulo(
        gx - 5 * e,
        y,
        16 * vao + 8.4 * e,
        4 * vao + 8.4 * e,
        tema == "light" ? "#fff" : escuro && tema != "candeia" ? "#0d241f" : "#241705",
        3 * e,
      );
      for (let i = 0; i < 64; i++) {
        const tem = q ? i < n : i >= saiu,
          bx = gx + (i % 16) * vao,
          by = y + 5 * e + (i >> 4) * vao;
        if (tem) caixaDeMemoria(bx, by, l);
        else {
          ctx.strokeStyle = escuro ? "rgba(255,255,255,.16)" : "rgba(29,21,51,.18)";
          ctx.lineWidth = 0.8 * e;
          ctx.strokeRect(bx + 0.5, by + 0.5, l - 1, l - 1);
        }
      }
    });
    const ya = yT + 52 * e,
      yb = yB - (j ? 64 : 38) * e;
    let y, rot;
    if (acab) {
      y = yb;
      rot = PI / 2;
    } else if (u < 0.5) {
      y = mistura(yb, ya, suave(trecho(u, 0, 0.44)));
      rot = -PI / 2 + suave(trecho(u, 0.4, 0.5)) * PI;
    } else {
      y = mistura(ya, yb, suave(trecho(u, 0.5, 1)));
      rot = PI / 2;
    }
    const vx = cx + (acab || u >= 0.5 ? -1 : 1) * 0;
    (j ? furgao : moto)(vx, y, (j ? 0.98 : 1.02) * e, rot, acab ? 0 : carr ? (j ? 4 : 1) : 0);
    const ty = yB + 4 * vao + 31 * e;
    if (acab) {
      ctx.save();
      const w = 16 * vao + 3 * e;
      retangulo(gx - 4 * e, ty - 19 * e, w + 4 * e, 27 * e, TINTAS.sol, 3 * e);
      texto("Pronto no ciclo " + milhar(fim), gx + 5 * e, ty, 15.5 * e, {
        p: 800,
        max: w - 12 * e,
      });
      ctx.restore();
    } else {
      texto("ciclo " + milhar(cic), gx, ty, 17 * e, {
        p: 800,
        e: "condensed",
        c: fg,
      });
      texto(n + " de 64", gx + 16 * vao, ty, 13 * e, {
        p: 600,
        a: "right",
        c: fg,
      });
    }
  });
}

const ABERTURA_SIMULADOR = 1.2;

// Simulador: primeiro as duas peças, depois a corrida
let aposta = null;

function peca(x, y, s, n, sub, c, sel) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  for (let i = 0; i < 6; i++) {
    const p = -50 + i * 20;
    retangulo(p - 4, -78, 8, 16, c);
    retangulo(p - 4, 62, 8, 16, c);
    retangulo(-78, p - 4, 16, 8, c);
    retangulo(62, p - 4, 16, 8, c);
  }
  ctx.save();
  ctx.translate(6, 9);
  retangulo(-64, -64, 128, 128, corDaSombra(), 7);
  ctx.restore();
  retangulo(-64, -64, 128, 128, "#0d241f", 7);
  retangulo(-54, -54, 108, 108, sel ? TINTAS.sol : "#fdfcff", 3);
  texto(n, 0, 10, 46, {
    p: 900,
    e: "extra-condensed",
    a: "center",
  });
  texto(sub, 0, 31, 12.5, {
    p: 700,
    a: "center",
  });
  ctx.restore();
}

export function simuladorCena(t, o = {}) {
  const k = fase(t, 0.8, ABERTURA_SIMULADOR),
    dy = o.dy || 0;
  if (k > 0) {
    ctx.globalAlpha = k;
    corrida(t - ABERTURA_SIMULADOR, o);
    ctx.globalAlpha = 1;
  }
  if (k >= 1) return;
  const lw = Math.min(largura * 0.5, 300),
    x0 = largura / 2 - lw,
    e = Math.min(lw / 195, altura / 470),
    fg = tema == "light" ? TINTAS.tinta : "#fdfcff",
    vz = 1 - k;
  if (vz > 0) {
    ctx.globalAlpha = limita(1 - k * 2.2);
    const yq = altura * 0.5 - 150 * e + dy;
    for (let j = 0; j < 2; j++) {
      const cx = x0 + lw * (j + 0.5),
        n = j ? 4 : 1;
      const pu = (t * 2.2 + j * 0.2) % 1;
      for (let i = 0; i < n; i++)
        caixaDeMemoria(cx + (i - n / 2) * 25 * e + 1, yq + Math.sin(pu * PI) * -8 * e, 22 * e);
      texto(j ? "4 por vez" : "1 por vez", cx, yq + 44 * e, 14 * e, {
        p: 700,
        a: "center",
        c: fg,
      });
    }
    ctx.globalAlpha = 1;
  }
  for (let j = 0; j < 2; j++) {
    const cx = x0 + lw * (j + 0.5),
      n = j ? "dma" : "cpu",
      yb = altura * 0.8 - (j ? 64 : 38) * e,
      s = e * mistura(1.02, 0.3, k) * (1 + (ELEVACAO[n] || 0) * 0.05),
      y = mistura(altura * 0.5 + 20 * e, yb, k) + dy;
    ctx.globalAlpha = 1 - trecho(k, 0.75, 1);
    peca(
      cx,
      y,
      s,
      j ? "DMA" : "CPU",
      j ? "só carrega" : "faz tudo",
      tema == "light" ? "#1f6b52" : "#7fc7a9",
      aposta == n,
    );
    if (k < 0.1 && Math.abs(dy) < 4) registraAlvo(n, cx, y, 150 * e, 150 * e, 0, () => escolheAposta(n));
    ctx.globalAlpha = 1;
  }
  if (aposta) {
    ctx.globalAlpha = limita(1 - k * 3);
    manuscrito(
      "minha aposta",
      x0 + lw * (aposta == "dma" ? 1.5 : 0.5),
      altura * 0.5 + 124 * e + dy,
      25 * e,
      fg,
      "center",
    );
    ctx.globalAlpha = 1;
  }
}

export function defineAposta(valor) {
  aposta = valor;
}
