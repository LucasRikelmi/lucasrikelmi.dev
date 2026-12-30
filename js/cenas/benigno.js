// Benigno: o “tudo bem” da equipe e o check-in semanal
import { TINTAS, comTinta, corDaSombra } from "../nucleo/cores.js";
import { folhaDePapel, junto, manuscrito, retangulo, texto, traco } from "../nucleo/desenho.js";
import { PI, acelera, fase, freia, mistura, trecho } from "../nucleo/numeros.js";
import { altura, ctx, estreito, largura, tema } from "../nucleo/palco.js";

function lapis(x, y, s, r) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(r);
  ctx.scale(s, s);
  ctx.save();
  ctx.translate(8, 12);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(26, -9);
  ctx.lineTo(180, -9);
  ctx.lineTo(180, 9);
  ctx.lineTo(26, 9);
  ctx.fillStyle = corDaSombra();
  ctx.fill();
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(28, -10);
  ctx.lineTo(28, 10);
  ctx.closePath();
  ctx.fillStyle = "#f3dcb8";
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(9, -3.2);
  ctx.lineTo(9, 3.2);
  ctx.closePath();
  ctx.fillStyle = TINTAS.tinta;
  ctx.fill();
  retangulo(28, -10, 130, 6.7, "#ffd06e");
  retangulo(28, -3.4, 130, 6.8, TINTAS.sol);
  retangulo(28, 3.3, 130, 6.7, "#d99a1f");
  retangulo(158, -10, 13, 20, TINTAS.lil);
  retangulo(162, -10, 2, 20, TINTAS.roxo);
  retangulo(166, -10, 2, 20, TINTAS.roxo);
  retangulo(171, -9, 14, 18, "#d98aa0", 4);
  ctx.restore();
}

function voltaDeCaneta(cx, cy, rx, ry, n) {
  const p = [];
  for (let i = 0; i <= 60 * n; i++) {
    const a = -2.1 + (i / 60) * PI * 2.18,
      k = 1 + 0.05 * Math.sin(a * 2 + 1) + i * 0.0011;
    p.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  return p;
}

export function checkin(o, c1 = 1, c2 = 1) {
  let ponta = null;
  folhaDePapel(300, 372, o, (w) => {
    texto("Check-in da semana", 18, 36, 24, {
      p: 900,
      e: "condensed",
    });
    texto("semana 46", 282, 36, 11, {
      a: "right",
      c: TINTAS.tinta2,
    });
    traco(
      [
        [18, 47],
        [282, 47],
      ],
      TINTAS.tinta,
      2,
    );
    texto("Como você se sentiu nesta semana?", 18, 76, 17, {
      p: 700,
      max: 264,
    });
    ["Muito mal", "Mal", "Neutro", "Bem", "Muito bem"].forEach((n, i) => {
      const x = 40 + i * 55;
      texto(String(i + 1), x, 132, 40, {
        p: 800,
        a: "center",
        e: "condensed",
        c: TINTAS.tinta,
      });
      texto(n, x, 151, 9.6, {
        a: "center",
        p: 500,
        c: TINTAS.tinta2,
      });
    });
    texto("Como esteve a carga de trabalho?", 18, 192, 14, {
      p: 700,
    });
    ["Leve", "Normal", "Pesada"].forEach((n, i) => {
      const x = 18 + i * 88;
      ctx.strokeStyle = TINTAS.tinta;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x + 0.5, 206, 15, 15);
      texto(n, x + 23, 219, 14, {
        p: 600,
      });
    });
    texto("Quer contar mais alguma coisa?", 18, 256, 14, {
      p: 700,
    });
    for (let i = 0; i < 3; i++)
      traco(
        [
          [18, 282 + i * 24],
          [282, 282 + i * 24],
        ],
        TINTAS.lin,
        1,
      );
    if (c1 > 0) {
      const p = voltaDeCaneta(95, 122, 25, 31, c1);
      traco(p, TINTAS.roxo, 3.2);
      ponta = p.at(-1);
    }
    if (c2 > 0) {
      const l = [
          [195, 212],
          [201, 220],
          [216, 199],
        ],
        p = [];
      const n = c2 * 20;
      for (let i = 0; i <= n; i++) {
        const u = (i / 20) * 2,
          j = Math.min(1, Math.floor(u));
        p.push([
          mistura(l[j][0], l[j + 1][0], Math.min(1, u - j)),
          mistura(l[j][1], l[j + 1][1], Math.min(1, u - j)),
        ]);
      }
      traco(p, TINTAS.roxo, 3.2);
      ponta = p.at(-1);
    }
  });
  return ponta;
}

function formulario(t, o = {}) {
  const s = Math.min((largura * (estreito ? 0.84 : 0.62)) / 300, (altura * (estreito ? 0.92 : 0.84)) / 372),
    c1 = trecho(t, 0.2, 0.75),
    c2 = trecho(t, 0.9, 1.1),
    x = largura / 2 + (o.dx || 0),
    y = altura / 2 + (o.dy || 0),
    r = 0.012;
  const p = checkin(
    {
      x,
      y,
      s,
      r,
      alto: 6,
    },
    c1,
    c2,
  ) || [95 - 17, 122 - 30];
  let lx = p[0],
    ly = p[1];
  if (c1 >= 1 && c2 <= 0) {
    const k = fase(t, 0.75, 0.9);
    lx = mistura(p[0], 195, k);
    ly = mistura(p[1], 212, k) - Math.sin(k * PI) * 20;
  }
  const fora = 1 - fase(t, -0.05, 0.2, freia) + fase(t, 1.12, 1.45, acelera);
  const X = x + (lx - 150) * s,
    Y = y + (ly - 186) * s;
  if (fora < 1 && !o.semLapis) lapis(X + fora * largura * 0.8, Y + fora * altura * 0.6, s * 0.95, 0.72);
  const a = fase(t, 1.2, 1.6, freia);
  if (a > 0) {
    const w = 240;
    folhaDePapel(
      w,
      92,
      {
        x: x + mistura(largura, estreito ? 14 : 60, a),
        y: y + 118 * s,
        s: s * 1.04,
        r: mistura(0.3, -0.045, a),
        alto: 8,
        cor: tema == "candeia" ? TINTAS.sol : "#ff9a6b",
      },
      () => {
        texto("Para o gestor de Operações", 14, 24, 11.5, {
          p: 600,
          c: "#4a1f08",
        });
        texto("Humor baixo e meta atrasada", 14, 48, 20, {
          p: 900,
          e: "condensed",
          max: 212,
        });
        texto("Colaborador 12, semana 46. Exemplo.", 14, 72, 11.5, {
          p: 500,
          c: "#4a1f08",
        });
      },
    );
  }
}

const ABERTURA_BENIGNO = 1.2;

// Benigno: todo mundo diz que está tudo bem
function pessoa(x, y, s, r, i, vira) {
  folhaDePapel(
    104,
    120,
    {
      x,
      y,
      s,
      r,
      alto: 4,
      cor: ["#fdfcff", "#fff1cf", "#fdfcff"][i % 3],
    },
    () => {
      const c = ["#a8500c", "#d98a2b", "#7a3b0c", "#c9671a", "#a8500c", "#d98a2b"][i];
      ctx.beginPath();
      ctx.arc(52, 50, 17, 0, 7);
      ctx.fillStyle = c;
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(20, 98);
      ctx.bezierCurveTo(22, 66, 82, 66, 84, 98);
      ctx.closePath();
      ctx.fill();
      texto("Colaborador " + (i + 8), 52, 112, 9.5, {
        p: 600,
        a: "center",
        c: TINTAS.tinta2,
      });
    },
  );
  ctx.save();
  ctx.translate(x + 22 * s, y - 58 * s);
  ctx.rotate(r * -0.6);
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.roundRect(-42, -15, 84, 30, 15);
  ctx.moveTo(-18, 14);
  ctx.lineTo(-24, 26);
  ctx.lineTo(-6, 14);
  ctx.fillStyle = vira > 0 ? "#ff9a6b" : TINTAS.tinta;
  ctx.fill();
  manuscrito(
    vira > 0.5 ? "na verdade..." : "tudo bem",
    0,
    7,
    vira > 0.5 ? 17 : 22,
    vira > 0 ? TINTAS.tinta : "#fff",
    "center",
  );
  ctx.restore();
}

export function benignoCena(t, o = {}) {
  comTinta("benigno", () => {
    const k = fase(t, 0.72, 1.15);
    if (k >= 1) return formulario(t - ABERTURA_BENIGNO, o);
    const dy = o.dy || 0,
      q = Math.min(largura / (estreito ? 390 : 470), altura / (estreito ? 450 : 470));
    const pos = (i) => [
      largura / 2 + ((i % 3) - 1) * 122 * q,
      altura / 2 + (((i / 3) | 0) - 0.5) * 180 * q + 22 * q + dy,
    ];
    for (let i = 0; i < 6; i++)
      if (i != 4 || k < 0.4) {
        const [x, y] = pos(i),
          l = (i % 3) - 1 || (i < 3 ? 0 : 0.01),
          f = i == 4 ? 0 : acelera(k);
        ctx.globalAlpha = i == 4 ? 1 - trecho(k, 0.1, 0.4) : 1;
        pessoa(
          x + l * f * largura * 1.1,
          y + (i < 3 ? -1 : 1) * f * altura * (i % 3 == 1 ? 1 : 0.3),
          q * (i == 4 ? 1 + k : 1),
          (((i * 37) % 7) - 3) * 0.018,
          i,
          i == 4 ? trecho(t, 0.42, 0.5) : 0,
        );
        ctx.globalAlpha = 1;
      }
    if (k > 0) {
      const [x, y] = pos(4);
      ctx.globalAlpha = trecho(k, 0.05, 0.4);
      junto(mistura(x, largura / 2, k), mistura(y, altura / 2 + dy, k), mistura(0.28, 1, k), () =>
        formulario(-1, {
          semLapis: true,
        }),
      );
      ctx.globalAlpha = 1;
    }
  });
}
