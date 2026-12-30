// NEXO: planilha, lote de documentos, visitas e a carta lacrada que vira ponto de luz
import { desenhaMapa } from "./mapa.js";
import { CENAS, TRANSICAO } from "./roteiro.js";
import { TINTAS, corDaSombra } from "../nucleo/cores.js";
import { alfinete, emCache, folhaDePapel, junto, retangulo, texto, traco } from "../nucleo/desenho.js";
import { PI, acelera, fase, freia, mistura, suave, trecho } from "../nucleo/numeros.js";
import { altura, ctx, estreito, largura } from "../nucleo/palco.js";

// NEXO: carta cifrada
const CARTA = [
  "Confirmação de visita",
  "",
  "Olá. Confirmamos a visita no",
  "dia e no horário combinados,",
  "no endereço do seu cadastro.",
  "Tenha os documentos à mão.",
  "",
  "O recibo vai em duas vias:",
  "uma fica com você.",
  "",
  "Equipe de atendimento",
];

const HEXADECIMAL = "0123456789abcdef";

const embaralha = (i, j) => {
  let x = (i * 73856093) ^ ((j + 1) * 19349663);
  x = Math.imul(x ^ (x >>> 13), 1274126177);
  return HEXADECIMAL[(x ^ (x >>> 16)) & 15];
};

function textoDaCarta(c) {
  CARTA.forEach((l, i) => {
    const y = (i ? 92 : 78) + i * 22,
      t = i ? 15.5 : 21;
    if (!l && c <= 0) return;
    const base = l || (c > 0 ? "" : "");
    const n = 26,
      tot = c * 1.5 - i * 0.05;
    let s = "";
    const L = l.length;
    for (let j = 0; j < Math.max(L, tot > 0.6 && l ? n : L); j++) {
      const vira = tot * 34 > j;
      s += vira ? (j % 9 == 8 ? " " : embaralha(i, j)) : l[j] || "";
    }
    const cf = tot * 34 > L;
    texto(s, 24, y, t * (cf && !i ? 0.74 : 1), {
      p: i ? (cf ? 600 : 500) : 800,
      c: cf ? TINTAS.roxo : TINTAS.tinta,
      max: 252,
    });
  });
}

function cartaNoEnvelope(t, o = {}) {
  const s = Math.min((largura * (estreito ? 0.8 : 0.56)) / 300, (altura * (estreito ? 0.9 : 0.84)) / 380),
    x = largura / 2 + (o.dx || 0),
    y = altura / 2 + (o.dy || 0);
  const c = trecho(t, 0.3, 1.0),
    d1 = fase(t, 1.05, 1.3),
    d2 = fase(t, 1.22, 1.47),
    en = fase(t, 1.35, 1.75, freia),
    des = fase(t, 1.6, 1.85),
    ab = fase(t, 1.82, 2.08);
  const w = 300,
    h = 380,
    te = h / 3,
    eh = 172,
    ew = 330;
  const ey = y + mistura(altura, 30 * s * 0, en); // envelope
  const env = (f) => {
    ctx.save();
    ctx.translate(x, ey);
    ctx.scale(s, s);
    f();
    ctx.restore();
  };
  if (en > 0)
    env(() => {
      retangulo(-ew / 2 + 7, -eh / 2 + 10, ew, eh, corDaSombra(), 3);
      retangulo(-ew / 2, -eh / 2, ew, eh, "#7f5bd6", 3);
      if (ab < 0.5) {
        const f = 1 - ab * 2;
        ctx.beginPath();
        ctx.moveTo(-ew / 2, -eh / 2);
        ctx.lineTo(0, -eh / 2 - 108 * f);
        ctx.lineTo(ew / 2, -eh / 2);
        ctx.closePath();
        ctx.fillStyle = "#7a5bbd";
        ctx.fill();
      }
    });
  // carta (dobra em três)
  if (ab < 0.5 || en < 1) {
    ctx.save();
    ctx.translate(
      x,
      y + (d2 > 0 ? mistura(0, mistura(-150, 0, des) * s, Math.min(1, d2)) : 0) * (en > 0 || d2 > 0 ? 1 : 0),
    );
    ctx.rotate(-0.01 * (1 - en));
    ctx.scale(s * mistura(1, 0.97, en), s * mistura(1, 0.97, en));
    if (en > 0 && des > 0) {
      ctx.beginPath();
      ctx.rect(-400, -900, 800, 900 + mistura(400, 0, 0) + eh * 2);
      ctx.clip();
    }
    const faixa = (j, fy, esc, sh) => {
      ctx.save();
      ctx.transform(1, 0, 0, esc, 0, fy);
      ctx.beginPath();
      ctx.rect(-w / 2, 0, w, te);
      ctx.clip();
      retangulo(-w / 2, 0, w, te, TINTAS.papel);
      ctx.translate(-w / 2, -j * te);
      textoDaCarta(c);
      texto("modelo 3", 276, 40, 12, {
        p: 600,
        a: "right",
        c: TINTAS.roxo,
      });
      ctx.translate(w / 2, j * te);
      if (sh > 0) retangulo(-w / 2, 0, w, te, `rgba(30,15,60,${sh})`);
      ctx.restore();
    };
    const verso = (fy, esc, sh) => {
      ctx.save();
      ctx.transform(1, 0, 0, esc, 0, fy);
      retangulo(-w / 2, 0, w, te, "#e2d7f5");
      if (sh > 0) retangulo(-w / 2, 0, w, te, `rgba(30,15,60,${sh})`);
      ctx.restore();
    };
    const k1 = Math.cos(d1 * PI),
      k2 = Math.cos(d2 * PI);
    const bot = te / 2 + (k1 > 0 ? te * k1 : 0),
      top = -te / 2 - (k2 > 0 ? te * k2 : 0);
    retangulo(-w / 2 + 6, top + 9, w, bot - top, corDaSombra());
    faixa(1, -te / 2, 1, 0);
    if (k1 > 0) faixa(2, te / 2, k1, 0.35 * (1 - k1));
    else verso(te / 2 + te * k1, -k1, 0.3 * (1 + k1));
    if (k2 > 0) faixa(0, -te / 2 - te * k2, k2, 0.35 * (1 - k2));
    else verso(-te / 2, -k2, 0.3 * (1 + k2));
    ctx.restore();
  }
  if (en > 0)
    env(() => {
      ctx.beginPath();
      ctx.moveTo(-ew / 2, -eh / 2);
      ctx.lineTo(0, 14);
      ctx.lineTo(ew / 2, -eh / 2);
      ctx.lineTo(ew / 2, eh / 2);
      ctx.lineTo(-ew / 2, eh / 2);
      ctx.closePath();
      ctx.fillStyle = "#b9a6e6";
      ctx.fill();
      traco(
        [
          [-ew / 2 + 2, eh / 2 - 2],
          [-24, 8],
        ],
        "#9c84d6",
        1.5,
      );
      traco(
        [
          [ew / 2 - 2, eh / 2 - 2],
          [24, 8],
        ],
        "#9c84d6",
        1.5,
      );
      if (ab >= 0.5) {
        const f = ab * 2 - 1;
        ctx.beginPath();
        ctx.moveTo(-ew / 2, -eh / 2);
        ctx.lineTo(0, -eh / 2 + 112 * f);
        ctx.lineTo(ew / 2, -eh / 2);
        ctx.closePath();
        ctx.fillStyle = "#cbbcf0";
        ctx.fill();
        ctx.strokeStyle = "#9c84d6";
        ctx.lineWidth = 1.5;
        ctx.stroke();
        if (!o.semSelo) sinete(t);
      }
    });
}

// cera derramada, sinete que desce, aperta e sobe
export function cera(k, marca, L = "N") {
  const p = [];
  for (let i = 0; i <= 72; i++) {
    const a = (i / 72) * PI * 2,
      r =
        34 * k * (1 + 0.055 * Math.sin(a * 3 + 0.6) + 0.04 * Math.sin(a * 7 + 2) + 0.025 * Math.sin(a * 11));
    p.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  const f = (c, dx, dy) => {
    ctx.beginPath();
    p.forEach(([x, y], i) => (i ? ctx.lineTo(x + dx, y + dy) : ctx.moveTo(x + dx, y + dy)));
    ctx.closePath();
    ctx.fillStyle = c;
    ctx.fill();
  };
  f(corDaSombra(), 4, 6);
  f("#a4212b", 0, 0);
  traco(
    p.slice(38, 60).map(([x, y]) => [x * 0.9, y * 0.9]),
    "#d9606a",
    2.4 * k,
  );
  if (marca <= 0) return;
  ctx.globalAlpha *= marca;
  ctx.beginPath();
  ctx.arc(0, 0, 24.5, 0, 7);
  ctx.fillStyle = "#8c1822";
  ctx.fill();
  ctx.strokeStyle = "#6d0f18";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 21, 0, 7);
  ctx.setLineDash([1.2, 3]);
  ctx.strokeStyle = "#d9606a";
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.setLineDash([]);
  const brasao = (c, d) => {
    ctx.save();
    ctx.translate(0, d);
    texto(L, 0, 13.5, 24, {
      p: 900,
      e: "condensed",
      a: "center",
      c,
    });
    ctx.beginPath();
    ctx.moveTo(-9, -8);
    ctx.lineTo(-11, -15);
    ctx.lineTo(-5, -11.5);
    ctx.lineTo(0, -17.5);
    ctx.lineTo(5, -11.5);
    ctx.lineTo(11, -15);
    ctx.lineTo(9, -8);
    ctx.closePath();
    ctx.fillStyle = c;
    ctx.fill();
    [-1, 1].forEach((l) => {
      for (let i = 0; i < 4; i++) {
        ctx.save();
        ctx.translate(l * (15.5 - i * 0.6), 9 - i * 6);
        ctx.rotate(l * (0.5 + i * 0.12));
        ctx.beginPath();
        ctx.ellipse(0, 0, 1.7, 3.7, 0, 0, 7);
        ctx.fill();
        ctx.restore();
      }
    });
    ctx.restore();
  };
  brasao("#5c0b13", -1);
  brasao("#e58088", 0.6);
}

function sinete(t) {
  const c = fase(t, 1.98, 2.1, freia);
  if (c <= 0) return;
  const d = fase(t, 2.04, 2.14, acelera),
    u = fase(t, 2.2, 2.36);
  ctx.save();
  ctx.translate(0, 16);
  cera(c, trecho(t, 2.13, 2.15));
  const y = u > 0 ? -230 * acelera(u) : -190 * (1 - d),
    al = Math.min(1, trecho(t, 2.0, 2.06)) * (1 - trecho(u, 0.6, 1));
  if (al > 0) {
    ctx.globalAlpha = al;
    ctx.translate(0, y);
    const q = -y / 190;
    ctx.save();
    ctx.translate(8 + 26 * q, 10 + 36 * q);
    ctx.beginPath();
    ctx.arc(0, -6, 25, 0, 7);
    ctx.fillStyle = corDaSombra();
    ctx.fill();
    ctx.restore();
    retangulo(-26, -13, 52, 15, "#c98f35", 3);
    retangulo(-26, -13, 52, 4, "#f0c267", 3);
    retangulo(-12, -26, 24, 14, "#a87224");
    ctx.beginPath();
    ctx.moveTo(-11, -25);
    ctx.bezierCurveTo(-22, -52, -20, -74, -13, -88);
    ctx.bezierCurveTo(-8, -102, 8, -102, 13, -88);
    ctx.bezierCurveTo(20, -74, 22, -52, 11, -25);
    ctx.closePath();
    ctx.fillStyle = "#3a2212";
    ctx.fill();
    traco(
      [
        [-9, -44],
        [-10, -66],
        [-6, -84],
      ],
      "#7a5030",
      3,
    );
  }
  ctx.restore();
}

export function cartaParada(o) {
  folhaDePapel(300, 380, o, () => {
    textoDaCarta(0);
    texto("modelo 3", 276, 40, 12, {
      p: 600,
      a: "right",
      c: TINTAS.roxo,
    });
  });
}

const ABERTURA_NEXO = 2.3;

// NEXO: a base vira lote, o lote vira pontos no mapa, e a carta é lacrada
const TIPOS = [
  ["Carta", "#6436cc"],
  ["Recibo", "#1a62c6"],
  ["Termo", "#1f6b52"],
];

const COR_KML = ["#2f9e62", "#3f86dd", "#ffc02e", "#ef7f3a", "#7a4ddb"];

function documentoPequeno(x, y, s, r, i) {
  const [n, c] = TIPOS[i % 3];
  folhaDePapel(
    74,
    94,
    {
      x,
      y,
      s,
      r,
      alto: 3,
    },
    () => {
      retangulo(0, 0, 74, 20, c);
      texto(n, 7, 14.5, 12.5, {
        p: 800,
        c: "#fff",
      });
      for (let j = 0; j < 5; j++) retangulo(7, 29 + j * 9, j == 4 ? 32 : j % 2 ? 52 : 60, 3, "#cfc3ec");
      retangulo(7, 80, 24, 6, c, 1);
    },
  );
}

const VISITAS = [
  [-0.33, -0.27],
  [0.12, -0.33],
  [0.34, -0.18],
  [-0.12, -0.12],
  [0.25, 0.02],
  [-0.36, 0.03],
  [-0.02, 0.1],
  [0.36, 0.2],
  [-0.24, 0.24],
  [0.12, 0.28],
];

function loteEVisitas(t, o) {
  const dx = o.dx || 0,
    q = Math.min(largura / (estreito ? 390 : 560), altura / 480),
    mx = Math.min(largura * 0.92, 640),
    my = altura * 0.9,
    ab = fase(t, 1.05, 1.32, freia),
    sf = acelera(trecho(t, 2.08, 2.34));
  // base importada
  const bs = fase(t, 1.0, 1.25, acelera);
  if (bs < 1)
    folhaDePapel(
      300,
      150,
      {
        x: largura / 2 + dx,
        y: altura / 2 - 140 * q - bs * altura * 0.8,
        s: q * 1.1,
        r: -0.012,
        alto: 4,
      },
      () => {
        retangulo(0, 0, 300, 24, TINTAS.roxo);
        texto("base.csv", 10, 17, 13, {
          p: 800,
          c: "#fff",
        });
        const n = 10 * trecho(t, 0.05, 0.75);
        for (let i = 0; i < 10; i++) {
          const y = 33 + i * 11.5;
          retangulo(10, y, 280, 8.5, i < n ? "#e2d7fb" : "#f3effc");
          [10, 92, 196, 250].forEach((x, j) =>
            retangulo(x + 3, y + 3, [60, 84, 38, 30][j], 2.6, i < n ? TINTAS.roxo : "#c5b9e2"),
          );
        }
      },
    );
  // mapa das visitas
  if (ab > 0) {
    const X = largura / 2 - sf * largura * 1.2,
      Y = altura / 2 + (1 - ab) * altura;
    ctx.save();
    ctx.translate(X, Y);
    ctx.rotate(-0.012 - sf * 0.15);
    retangulo(-mx / 2 + 7, -my / 2 + 10, mx, my, corDaSombra());
    ctx.translate(-mx / 2, -my / 2);
    emCache("visitas", mx, my, 1, () => desenhaMapa(1 / 13, mx * 0.6, my * 0.64));
    ctx.restore();
  }
  for (let i = 0; i < 10; i++) {
    const e = fase(t, 0.12 + i * 0.055, 0.42 + i * 0.055, freia),
      m = fase(t, 1.2 + i * 0.03, 1.5 + i * 0.03);
    if (e <= 0) continue;
    const gx = largura / 2 + dx + ((i % 5) - 2) * 74 * q,
      gy = altura / 2 + (((i / 5) | 0) * 98 + 18) * q,
      x0 = largura / 2 + dx,
      y0 = altura / 2 - 120 * q;
    let x = mistura(x0, gx, e),
      y = mistura(y0, gy, e);
    if (m > 0) {
      x = mistura(x, largura / 2 + VISITAS[i][0] * mx - sf * largura * 1.2, m);
      y = mistura(y, altura / 2 + VISITAS[i][1] * my, m) - Math.sin(m * PI) * 30;
    }
    if (m < 0.7)
      documentoPequeno(
        x,
        y,
        q * 0.92 * mistura(0.3, 1, e) * (1 - m * 0.95),
        (1 - e) * 0.4 + (((i * 29) % 7) - 3) * 0.012,
        i,
      );
    if (m > 0.55) {
      const v = freia(trecho(m, 0.55, 1)),
        a = TINTAS.sol;
      TINTAS.sol = COR_KML[(i * 3) % 5];
      alfinete(x, y, (estreito ? 0.72 : 0.95) * v);
      TINTAS.sol = a;
    }
  }
  // acompanhamento: previsto e realizado
  const c = fase(t, 1.62, 1.85, freia);
  if (c > 0)
    folhaDePapel(
      250,
      104,
      {
        x: largura / 2 - sf * largura * 1.2 + (estreito ? 30 : -mx * 0.1),
        y: altura / 2 + my / 2 - 46 * q + (1 - c) * altura * 0.6,
        s: q * 1.02,
        r: 0.025,
        alto: 8,
      },
      () => {
        texto("Visitas", 12, 20, 14, {
          p: 800,
        });
        texto("previsto", 150, 19, 10.5, {
          p: 600,
          a: "right",
          c: TINTAS.tinta2,
        });
        texto("realizado", 238, 19, 10.5, {
          p: 700,
          a: "right",
          c: TINTAS.roxo,
        });
        traco(
          [
            [12, 92],
            [238, 92],
          ],
          TINTAS.lin,
          1,
        );
        ctx.setLineDash([5, 4]);
        traco(
          [
            [14, 88],
            [236, 32],
          ],
          TINTAS.tinta2,
          1.8,
        );
        ctx.setLineDash([]);
        const R_ = [0, 0.05, 0.16, 0.2, 0.36, 0.42, 0.58, 0.63, 0.8],
          n = trecho(t, 1.78, 2.02) * 8,
          p = [];
        for (let i = 0; i <= n; i++) p.push([14 + i * 24, 88 - R_[i] * 50]);
        if (p.length > 1) traco(p, TINTAS.roxo, 3.2);
      },
    );
}

export function nexoCena(t, o = {}) {
  if (t < 2.4) loteEVisitas(t, o);
  const k = fase(t, 2.06, 2.36);
  if (k > 0) {
    const px = mistura(largura / 2 + VISITAS[6][0] * largura * 0.8, largura / 2, k),
      py = mistura(altura / 2 + VISITAS[6][1] * altura, altura / 2, k);
    k < 1
      ? junto(px, py, mistura(0.05, 1, k), () => cartaNoEnvelope(0))
      : cartaNoEnvelope(t - ABERTURA_NEXO, o);
  }
}

// a carta lacrada se afasta até caber em um ponto de luz, e é dele que os outros saem
export const vooDaCarta = (v) => {
  const s = Math.min((largura * (estreito ? 0.8 : 0.56)) / 300, (altura * (estreito ? 0.9 : 0.84)) / 380),
    k = suave(v),
    z = Math.exp(-4.3 * k);
  return {
    x: largura / 2 + Math.sin(k * PI * 1.5) * largura * 0.13 * (1 - k),
    y: altura * 0.5 - Math.sin(k * PI) * altura * 0.13 - k * altura * 0.06,
    r: -0.2 * Math.sin(k * PI * 1.6) - 0.9 * k * k,
    s: s * z,
    z,
    f: 1 - 0.38 * Math.sin(k * PI * 3) ** 2 * (1 - k),
  };
};

export const avancoDoVoo = (t) => trecho(t, CENAS[5].l - 0.5, CENAS[5].l + TRANSICAO * 0.42);

export function cartaAoLonge(t) {
  const n = avancoDoVoo(t),
    p = vooDaCarta(n),
    b = trecho(n, 0.72, 1);
  if (b > 0) {
    const r = Math.max(2.2, p.s * 46),
      q = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 7);
    q.addColorStop(0, `rgba(255,192,46,${0.75 * b})`);
    q.addColorStop(0.25, `rgba(255,192,46,${0.24 * b})`);
    q.addColorStop(1, "rgba(255,192,46,0)");
    retangulo(p.x - r * 7, p.y - r * 7, r * 14, r * 14, q);
  }
  const a = 1 - trecho(n, 0.86, 1);
  if (a > 0) {
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(p.x, p.y);
    ctx.rotate(p.r);
    ctx.scale(p.z * p.f, p.z);
    ctx.translate(-largura / 2, -altura / 2);
    cartaNoEnvelope(2.45);
    ctx.restore();
  }
  if (b > 0) {
    ctx.globalAlpha = b;
    ctx.beginPath();
    ctx.arc(p.x, p.y, Math.max(2.2, p.s * 46 * (1 - b) + 2.6 * b), 0, 7);
    ctx.fillStyle = "#ffe08a";
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}
