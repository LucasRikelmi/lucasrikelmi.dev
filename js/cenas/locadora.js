// Locadora: oito contratos para um carro, e só o primeiro fecha
import { TINTAS, comTinta, corDaSombra, misturaCor } from "../nucleo/cores.js";
import { FOTOS, carimbo, folhaDePapel, foto, retangulo, texto, traco } from "../nucleo/desenho.js";
import { PI, acelera, fase, freia, mistura, trecho } from "../nucleo/numeros.js";
import { altura, ctx, estreito, largura } from "../nucleo/palco.js";

// carro visto de cima, comprimento 200, frente para a direita
export function carro(x, y, s, r = 0, tinta = 0, lata = TINTAS.sol) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(r);
  ctx.scale(s, s);
  const cx = misturaCor(lata[0] == "#" ? lata : TINTAS.sol, "#f8f5fd", tinta),
    li = TINTAS.tinta,
    lw = 2.2;
  ctx.lineJoin = ctx.lineCap = "round";
  if (tinta < 1) {
    ctx.save();
    ctx.globalAlpha = 1 - tinta;
    ctx.translate(3, 6);
    ctx.beginPath();
    ctx.roundRect(-99, -41, 198, 82, 30);
    ctx.fillStyle = corDaSombra();
    ctx.fill();
    ctx.restore();
  }
  [
    [-62, -44],
    [58, -44],
    [-62, 36],
    [58, 36],
  ].forEach(([a, b]) => retangulo(a - 14, b, 30, 8, TINTAS.tinta, 3));
  const c = new Path2D(
    "M-92 -30 C-88 -40 -70 -42 -40 -42 L46 -42 C74 -42 90 -36 96 -22 C100 -10 100 10 96 22 C90 36 74 42 46 42 L-40 42 C-70 42 -88 40 -92 30 C-98 14 -98 -14 -92 -30Z",
  );
  ctx.fillStyle = cx;
  ctx.fill(c);
  ctx.strokeStyle = li;
  ctx.lineWidth = lw;
  ctx.stroke(c);
  const vid = misturaCor("#3a2a57", "#e9e1f7", tinta);
  const V = (d) => {
    const p = new Path2D(d);
    ctx.fillStyle = vid;
    ctx.fill(p);
    ctx.lineWidth = 1.6;
    ctx.stroke(p);
  };
  V("M28 -33 C40 -31 46 -18 47 0 C46 18 40 31 28 33 L10 27 C14 14 14 -14 10 -27Z");
  V("M-58 -31 C-66 -18 -66 18 -58 31 L-44 26 C-48 14 -48 -14 -44 -26Z");
  V("M22 -35 L4 -30 L-14 -30 L-14 -36Z");
  V("M-20 -36 L-20 -30 L-42 -29 L-54 -34Z");
  V("M22 35 L4 30 L-14 30 L-14 36Z");
  V("M-20 36 L-20 30 L-42 29 L-54 34Z");
  ctx.lineWidth = 1.3;
  ctx.stroke(
    new Path2D(
      "M8 -27 L-43 -26 M8 27 L-43 26 M52 -30 C70 -28 82 -22 88 -14 M52 30 C70 28 82 22 88 14 M-68 -28 L-84 -24 M-68 28 L-84 24 M-17 -42 L-17 -30 M-17 42 L-17 30",
    ),
  );
  const far = (p) => {
    const q = new Path2D(p);
    ctx.fillStyle = misturaCor("#fff3d2", "#ffffff", tinta);
    ctx.fill(q);
    ctx.stroke(q);
  };
  far("M78 -36 C88 -33 94 -27 96 -19 L86 -22 C84 -28 82 -32 78 -36Z");
  far("M78 36 C88 33 94 27 96 19 L86 22 C84 28 82 32 78 36Z");
  const lan = (p) => {
    const q = new Path2D(p);
    ctx.fillStyle = misturaCor("#c43d5a", "#ffffff", tinta);
    ctx.fill(q);
    ctx.stroke(q);
  };
  lan("M-90 -31 L-94 -18 L-88 -18 L-82 -34Z");
  lan("M-90 31 L-94 18 L-88 18 L-82 34Z");
  [-1, 1].forEach((d) => {
    ctx.beginPath();
    ctx.moveTo(16, 42 * d);
    ctx.lineTo(20, 51 * d);
    ctx.lineTo(30, 50 * d);
    ctx.lineTo(28, 42 * d);
    ctx.closePath();
    ctx.fillStyle = cx;
    ctx.fill();
    ctx.stroke();
  });
  ctx.restore();
}

export const medidasContrato = {};

export function medeContrato() {
  const s = Math.min((largura * (estreito ? 0.8 : 0.62)) / 300, (altura * (estreito ? 0.9 : 0.86)) / 400);
  medidasContrato.s = s;
  medidasContrato.cx = largura / 2;
  medidasContrato.cy = altura / 2;
  medidasContrato.car = [largura / 2, altura / 2 + -12 * s, 0.93 * s * 1.12];
}

const linhaDeFormulario = (rot, val, x, y, w) => {
  texto(rot, x, y, 9.5, {
    p: 500,
    c: TINTAS.tinta2,
  });
  texto(val, x, y + 15, 14, {
    p: 700,
    max: w - 4,
  });
  traco(
    [
      [x, y + 21],
      [x + w, y + 21],
    ],
    TINTAS.lin,
    1,
  );
};

export function contrato(o, f = 0, carroNo = true) {
  folhaDePapel(
    300,
    400,
    {
      ...o,
    },
    (w, h) => {
      texto("Contrato de locação", 18, 38, 25, {
        p: 900,
        e: "condensed",
      });
      traco(
        [
          [18, 48],
          [282, 48],
        ],
        TINTAS.tinta,
        2,
      );
      linhaDeFormulario("Veículo", "Virtus Highline", 18, 68, 150);
      linhaDeFormulario("Placa", "KJH5E09", 186, 68, 96);
      if (carroNo) carro(150, 188, 1.04, 0, 1);
      ctx.setLineDash([3, 4]);
      traco(
        [
          [34, 242],
          [266, 242],
        ],
        TINTAS.lin,
        1,
      );
      ctx.setLineDash([]);
      linhaDeFormulario("Avarias na retirada", "nenhuma", 18, 266, 264);
      linhaDeFormulario("Cliente", f > 0 ? "o primeiro a pedir" : "", 18, 306, 150);
      traco(
        [
          [18, 374],
          [150, 374],
        ],
        TINTAS.tinta,
        1,
      );
      texto("assinatura", 18, 386, 9.5, {
        p: 500,
        c: TINTAS.tinta2,
      });
      if (f > 0) carimbo("Fechado", 222, 344, f, TINTAS.roxo, 24);
    },
  );
}

// uma via pequena do contrato: todas têm o mesmo carro e a mesma placa
function viaPequena(i, o, car) {
  folhaDePapel(150, 200, o, () => {
    texto("Contrato", 12, 25, 18, {
      p: 900,
      e: "condensed",
    });
    traco(
      [
        [12, 33],
        [138, 33],
      ],
      TINTAS.tinta,
      1.6,
    );
    carro(75, 78, 0.58, 0, 1);
    texto("KJH5E09", 75, 132, 25, {
      p: 900,
      e: "condensed",
      a: "center",
    });
    traco(
      [
        [12, 146],
        [138, 146],
      ],
      TINTAS.lin,
      1,
    );
    traco(
      [
        [12, 182],
        [84, 182],
      ],
      TINTAS.tinta,
      1,
    );
    if (car > 0)
      i == 5
        ? carimbo("Fechado", 94, 166, car, TINTAS.roxo, 19)
        : carimbo("Já saiu", 92, 166, car, "#a3283f", 19);
  });
}

function cadeado(x, y, s, f) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.beginPath();
  const d = (1 - f) * 9;
  ctx.moveTo(-9, -4);
  ctx.lineTo(-9, -13 - d);
  ctx.arc(0, -13 - d, 9, PI, 0);
  ctx.lineTo(9, -4 - d);
  ctx.strokeStyle = TINTAS.tinta;
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.strokeStyle = TINTAS.papel;
  ctx.lineWidth = 3;
  ctx.stroke();
  retangulo(-16, -6, 32, 26, TINTAS.papel, 4);
  ctx.strokeStyle = TINTAS.tinta;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 5, 3.4, 0, 7);
  ctx.fillStyle = TINTAS.tinta;
  ctx.fill();
  retangulo(-1.5, 5, 3, 8, TINTAS.tinta);
  ctx.restore();
}

// oito vias saem de um contrato só, com um carro no meio; a primeira tranca, as outras caem
function oitoContratos(t, o = {}) {
  medeContrato();
  const s = medidasContrato.s;
  if (t >= 2.85)
    return contrato(
      {
        x: medidasContrato.cx + (o.dx || 0),
        y: medidasContrato.cy + (o.dy || 0),
        s,
        r: o.r || 0,
        alto: 6,
      },
      1,
    );
  ctx.save();
  ctx.translate(o.dx || 0, o.dy || 0);
  const q = Math.min((largura * 0.95) / 642, (altura * (estreito ? 0.94 : 0.85)) / 540),
    vao = Math.min(altura * (estreito ? 0.93 : 0.84) - 400 * q, 215 * q),
    cs = Math.min((vao * 0.66) / 100, q * 1.55),
    cx = medidasContrato.cx,
    cy = medidasContrato.cy;
  const cv_ = estreito ? cy : altura * 0.46,
    lug = (i) => [cx + ((i % 4) - 1.5) * 162 * q, cv_ + (i < 4 ? -1 : 1) * (vao / 2 + 100 * q)];
  const m = fase(t, 0.08, 0.5),
    fim = fase(t, 2.42, 2.8),
    tr0 = trecho(t, 1.42, 1.56);
  for (const i of [3, 0, 6, 2, 4, 7, 1]) {
    const n = [3, 0, 6, 2, 4, 7, 1].indexOf(i),
      e = fase(t, 0.2 + n * 0.07, 0.55 + n * 0.07, freia),
      c = trecho(t, 1.62 + n * 0.045, 1.74 + n * 0.045),
      k = fase(t, 1.92 + n * 0.05, 2.3 + n * 0.05, acelera);
    if (e <= 0 || k >= 1) continue;
    const [x, y] = lug(i),
      r = (((i * 37) % 11) - 5) * 0.011;
    viaPequena(
      i,
      {
        x: mistura(cx, x, e),
        y: mistura(cy, y, e) + k * altura * 1.1,
        r: mistura(0.3, r, e) + k * (i % 2 ? 0.7 : -0.7),
        s: q * mistura(0.7, 1, e),
        alto: 4,
      },
      c,
    );
  }
  {
    const [x, y] = lug(5),
      z = mistura(2 * s, q, m),
      z2 = mistura(z, 2 * s, fim),
      p = {
        x: mistura(mistura(cx, x, m), cx, fim),
        y: mistura(mistura(cy, y, m), cy, fim),
        r: -0.012 * m * (1 - fim),
      },
      gi = fim > 0 ? fim : m,
      larga = Math.max(0.02, Math.abs(Math.cos(gi * PI))),
      mini = fim > 0 ? fim < 0.5 : m > 0.5;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(larga, 1);
    if (mini)
      viaPequena(
        5,
        {
          x: 0,
          y: 0,
          r: p.r,
          s: z2,
          alto: 5,
        },
        trecho(t, 1.54, 1.66),
      );
    else
      contrato(
        {
          x: 0,
          y: 0,
          r: p.r,
          s: z2 / 2,
          alto: 6,
        },
        fim > 0 ? 1 : 0,
        fim > 0,
      );
    ctx.restore();
  }
  const d = fase(t, 0.05, 0.45),
    foi = fase(t, 2.3, 2.72, acelera);
  if (foi < 1) {
    const x = cx + foi * largura,
      y = mistura(cy - 12 * s, cv_, d),
      z = mistura(s * 1.04, cs, d);
    if (tr0 > 0) {
      const b = trecho(t, 1.46, 1.6);
      ctx.globalAlpha = (1 - b) * 0.8;
      ctx.beginPath();
      ctx.ellipse(x, y, 112 * z * (1 + b * 0.35), 62 * z * (1 + b * 0.5), 0, 0, 7);
      ctx.strokeStyle = TINTAS.sol;
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    carro(x, y, z, 0, 1 - trecho(d, 0.2, 0.9));
    if (tr0 > 0) {
      ctx.globalAlpha = Math.min(1, tr0 * 4);
      cadeado(x + 4 * z, y + 2 * z, cs * 1.25 * mistura(1.5, 1, freia(tr0)), trecho(tr0, 0.5, 1));
      ctx.globalAlpha = 1;
    }
  }
  ctx.restore();
}

function telas(t, dy) {
  const e = fase(t, 2.1, 2.5, freia),
    e2 = fase(t, 2.35, 2.75, freia),
    e3 = fase(t, 2.9, 3.25);
  if (e <= 0) return;
  const dw = Math.min(largura * (estreito ? 0.86 : 0.8), altura * (estreito ? 0.62 : 0.74) * 1.6),
    dh = dw * 0.625,
    cy = altura * (estreito ? 0.42 : 0.46) + dy;
  foto(FOTOS.a, dw, dh, {
    x: largura / 2 - (estreito ? 0 : largura * 0.03) - e3 * largura * 0.02,
    y: cy + (1 - e) * altura,
    r: -0.02 - e3 * 0.03,
    alto: 5,
  });
  if (e3 > 0)
    foto(FOTOS.b, dw, dh, {
      x: largura / 2 - (estreito ? 0 : largura * 0.03) + (1 - e3) * largura * 1.1,
      y: cy + e3 * 4,
      r: 0.015 + (1 - e3) * 0.2,
      alto: 7,
    });
  const ph = Math.min(altura * 0.62, dh * 1.25),
    pw = (ph * 390) / 844;
  foto(FOTOS.c, pw, ph, {
    x: largura / 2 + dw / 2 - pw * (estreito ? 0.45 : 0.42),
    y: altura - ph / 2 - altura * 0.03 + dy + (1 - e2) * altura,
    r: 0.05,
    alto: 9,
  });
}

export function locadoraCena(t, o = {}) {
  comTinta("locadora", () => {
    const e = fase(t, 3.15, 3.55, acelera);
    if (e < 1)
      oitoContratos(t, {
        ...o,
        dx: (o.dx || 0) - e * largura * 1.15,
        r: -e * 0.3,
      });
    telas(t - 1.1, o.dy || 0);
  });
}
