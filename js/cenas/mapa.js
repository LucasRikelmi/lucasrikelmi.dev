// Mapa de Goiás em papel dobrado, da divisa do estado até a porta da casa
import { GEOMETRIA } from "../dados/geometria.js";
import { TINTAS, corDaSombra, misturaCor } from "../nucleo/cores.js";
import { caminho, decodifica, leLinhas } from "../nucleo/dados.js";
import { emCache, lampada, manuscrito, retangulo, sombraFace, texto, traco } from "../nucleo/desenho.js";
import { PI, mistura, trecho } from "../nucleo/numeros.js";
import { altura, ctx, defineCtx, densidade, estreito, largura } from "../nucleo/palco.js";

const TONS = ["#d9cbfa", "#efe9fd", "#c3aef5", "#e5dbfc", "#cdbbf7", "#f6f2fe"];

const municipiosPorTom = [[], [], [], [], [], []];

const todosMunicipios = [];

GEOMETRIA.municipiosDeGoias.forEach(([c, s]) => {
  const l = leLinhas(s, 25);
  municipiosPorTom[c].push(...l);
  todosMunicipios.push(...l);
});

const caminhosPorTom = municipiosPorTom.map((l) => caminho(l, 1));

const limites = caminho(todosMunicipios, 1);

const rodovias = caminho(leLinhas(GEOMETRIA.rodovias, 25), 1);

const RUAS = {
  pa: caminho(leLinhas(GEOMETRIA.ruas.pa, 1)),
  pr: caminho(leLinhas(GEOMETRIA.ruas.pr, 1)),
  la: caminho(leLinhas(GEOMETRIA.ruas.la, 4)),
};

// ruas distantes em ladrilhos de 4 km: só o que está na tela é riscado
const LADRILHOS = new Map();

leLinhas(GEOMETRIA.ruas.lr, 4).forEach((l) => {
  let c = 0;
  for (let i = 1; i < l.length; i++) c += Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]);
  const k = Math.floor(l[0][0] / 4e3) + "," + Math.floor(l[0][1] / 4e3),
    o =
      LADRILHOS.get(k) ||
      LADRILHOS.set(k, {
        x: Math.floor(l[0][0] / 4e3) * 4e3,
        y: Math.floor(l[0][1] / 4e3) * 4e3,
        g: new Path2D(),
        p: new Path2D(),
      }).get(k),
    q = c > 420 ? o.g : o.p;
  l.forEach(([x, y], i) => (i ? q.lineTo(x, y) : q.moveTo(x, y)));
});

const ruasDistantes = (e, ox, oy, tudo) => {
  for (const t of LADRILHOS.values()) {
    const x = ox + t.x * e,
      y = oy + t.y * e,
      m = 2e3 * e;
    if (x > largura + m || y > altura + m || x + 4e3 * e < -m || y + 4e3 * e < -m) continue;
    ctx.stroke(t.g);
    if (tudo) ctx.stroke(t.p);
  }
};

const portas = (() => {
  const a = decodifica(GEOMETRIA.portas, Int16Array),
    p = new Path2D();
  for (let i = 0; i < a.length; i += 2) {
    p.moveTo(a[i] + 1.7, a[i + 1]);
    p.arc(a[i], a[i + 1], 1.7, 0, 7);
  }
  return p;
})();

// folha em metros a partir do 1200 da T-63
export const FOLHA = {
  x0: -455e3,
  y0: -505e3,
  w: 810e3,
  h: 905e3,
};

export function desenhaMapa(e, ox, oy) {
  // e = px por metro; ox,oy = onde cai o ponto do endereço
  const mpp = 1 / e;
  ctx.save();
  ctx.translate(ox, oy);
  ctx.scale(e, e);
  retangulo(FOLHA.x0, FOLHA.y0, FOLHA.w, FOLHA.h, TINTAS.papel);
  if (mpp > 14) {
    ctx.lineWidth = 1 * mpp;
    ctx.strokeStyle = TINTAS.lin;
    ctx.globalAlpha = 0.8;
    for (let lo = -53; lo < -45; lo++) {
      const x = (lo + 49.26985) * 106618;
      ctx.beginPath();
      ctx.moveTo(x, FOLHA.y0 + 28e3);
      ctx.lineTo(x, FOLHA.y0 + FOLHA.h - 118e3);
      ctx.stroke();
    }
    for (let la = -13; la > -20; la--) {
      const y = -(la + 16.71427) * 110650;
      ctx.beginPath();
      ctx.moveTo(FOLHA.x0 + 28e3, y);
      ctx.lineTo(FOLHA.x0 + FOLHA.w - 28e3, y);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    caminhosPorTom.forEach((p, i) => {
      ctx.fillStyle = TONS[i];
      ctx.fill(p);
    });
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 0.9 * mpp;
    ctx.lineJoin = "round";
    ctx.stroke(limites);
    ctx.strokeStyle = TINTAS.roxo;
    ctx.lineWidth = Math.max(2.2 * mpp, mpp > 600 ? 3000 : 0);
    ctx.stroke(rodovias);
  } else retangulo(FOLHA.x0, FOLHA.y0, FOLHA.w, FOLHA.h, "#d9cbfa");
  if (mpp < 115 && mpp > 14) {
    ctx.globalAlpha = trecho(mpp, 115, 65);
    retangulo(FOLHA.x0, FOLHA.y0, FOLHA.w, FOLHA.h, "#d9cbfa");
    ctx.globalAlpha = 1;
  }
  const c = trecho(-Math.log(mpp), -Math.log(420), -Math.log(120));
  if (c > 0) {
    ctx.globalAlpha = c;
    ctx.lineCap = ctx.lineJoin = "round";
    ctx.strokeStyle = "#fff";
    const lr = Math.max(10, 0.7 * mpp),
      la = Math.max(20, mistura(1.7, 1, trecho(mpp, 30, 90)) * mpp);
    if (mpp > 2.2 && mpp < 190) {
      const f = c * trecho(mpp, 190, 120);
      ctx.globalAlpha = f;
      ctx.lineWidth = Math.max(10, mistura(0.55, 0.38, trecho(mpp, 40, 90)) * mpp);
      ctx.strokeStyle = mpp > 62 ? misturaCor("#ffffff", "#9a7bea", trecho(mpp, 62, 105)) : "#fff";
      ruasDistantes(e, ox, oy, mpp < 80);
      ctx.stroke(RUAS.pr);
      ctx.globalAlpha = c;
      ctx.strokeStyle = "#fff";
    }
    if (mpp < 40) {
      ctx.lineWidth = lr;
      ctx.stroke(RUAS.pr);
    }
    if (mpp > 2.2) {
      ctx.lineWidth = la;
      ctx.strokeStyle = mpp > 62 ? misturaCor("#ffffff", "#7f5bd6", trecho(mpp, 62, 105)) : "#fff";
      ctx.stroke(RUAS.la);
    }
    ctx.lineWidth = la;
    ctx.stroke(RUAS.pa);
    if (mpp < 9) {
      ctx.globalAlpha = trecho(mpp, 9, 4);
      ctx.fillStyle = "#9a7bea";
      ctx.fill(portas);
    }
    ctx.globalAlpha = 1;
  }
  ctx.restore();
  if (mpp > 330) {
    const k = trecho(mpp, 330, 600);
    ctx.save();
    ctx.globalAlpha = k;
    const X = (x) => ox + x * e,
      Y = (y) => oy + y * e,
      q = (FOLHA.w * e) / 300;
    GEOMETRIA.cidadesDeGoias.forEach(([n, x, y]) => {
      if (n == "Aparecida de Goiânia" || n == "Posse") return;
      const cap = n == "Goiânia";
      if (cap) return;
      ctx.beginPath();
      ctx.arc(X(x), Y(y), 1.5 * q, 0, 7);
      ctx.fillStyle = TINTAS.tinta;
      ctx.fill();
      const esq = /^(Mineiros|Goiás|Aruanã|Uruaçu|Jataí|Posse|Campos Belos)$/.test(n);
      texto(
        n
          .replace("Alto Paraíso de Goiás", "Alto Paraíso")
          .replace("São Miguel do Araguaia", "S. Miguel do Araguaia"),
        X(x) + (esq ? -3 : 3) * q,
        Y(y) + 2.2 * q,
        6.2 * q,
        {
          p: 600,
          a: esq ? "right" : "left",
          h: "rgba(248,245,253,.75)",
          hl: 1.6 * q,
        },
      );
    });
    ctx.beginPath();
    ctx.arc(X(0), Y(0), 3.4 * q, 0, 7);
    ctx.fillStyle = TINTAS.sol;
    ctx.fill();
    ctx.strokeStyle = TINTAS.tinta;
    ctx.lineWidth = 1.3 * q;
    ctx.stroke();
    texto("Goiânia", X(0) + 6 * q, Y(0) + 3.4 * q, 9 * q, {
      p: 800,
      h: "rgba(248,245,253,.8)",
      hl: 2 * q,
    });
    [
      ["Mato Grosso", -375e3, -120e3],
      ["DF", 160e3, -101e3],
      ["Tocantins", -10e3, -452e3],
      ["Minas Gerais", 262e3, 130e3],
    ].forEach(([n, x, y]) =>
      texto(n, X(x), Y(y), 6.6 * q, {
        p: 500,
        c: "#8f7fb5",
        a: "center",
      }),
    );
    const bx = X(FOLHA.x0 + 28e3),
      by = Y(FOLHA.y0 + FOLHA.h);
    texto("Candeia", bx, by - 14 * q, 35 * q, {
      p: 900,
      e: "extra-condensed",
    });
    {
      const w = ctx.measureText("Candeia").width;
      lampada(bx + w + 24 * q, by - 31 * q, 0.34 * q);
    }
    const ex = X(FOLHA.x0 + FOLHA.w - 28e3),
      km = 100e3 * e;
    retangulo(ex - km, by - 20 * q, km / 2, 3 * q, TINTAS.tinta);
    ctx.strokeStyle = TINTAS.tinta;
    ctx.lineWidth = 0.8 * q;
    ctx.strokeRect(ex - km, by - 20 * q, km, 3 * q);
    texto("100 km", ex, by - 25 * q, 6.4 * q, {
      a: "right",
    });
    texto("246 municípios", ex, by - 9 * q, 6.4 * q, {
      a: "right",
      c: TINTAS.tinta2,
    });
    ctx.restore();
  }
}

function capa(w, h) {
  const m = (FOLHA.w / 3) * escalaMapa * 1.8;
  emCache("capa", 200, (200 * h) / w, m / 200, () => desenhaCapa(200, (200 * h) / w), w / 200);
}

function desenhaCapa(w, h) {
  const q = w / 200;
  retangulo(0, 0, w, h, TINTAS.papel);
  // marcas de dobra e o avesso do mapa aparecendo de leve
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, w, h);
  ctx.clip();
  ctx.globalAlpha = 0.16;
  ctx.translate(w * 0.9, h * 0.62);
  const e = (w * 1.5) / 800e3;
  ctx.scale(-e, e);
  ctx.strokeStyle = TINTAS.roxo;
  ctx.lineWidth = 2.2 / e;
  ctx.stroke(rodovias);
  ctx.lineWidth = 0.6 / e;
  ctx.stroke(limites);
  ctx.restore();
  traco(
    [
      [w * 0.5, 0],
      [w * 0.5, h],
    ],
    "#e6e0f4",
    1.2 * q,
  );
  traco(
    [
      [0, h * 0.5],
      [w, h * 0.5],
    ],
    "#e6e0f4",
    1.2 * q,
  );
  ctx.save();
  ctx.translate(22 * q, h * 0.3);
  ctx.rotate(-0.05);
  manuscrito("av t63 1200", 0, 0, 40 * q, TINTAS.roxo);
  manuscrito("setor bueno", 3 * q, 34 * q, 37 * q, TINTAS.roxo);
  manuscrito("goiania", 4 * q, 67 * q, 37 * q, TINTAS.roxo);
  traco(
    [
      [2 * q, 78 * q],
      [50 * q, 75 * q],
      [84 * q, 78 * q],
    ],
    TINTAS.roxo,
    1.7 * q,
  );
  ctx.restore();
}

let folhaCache = null;

function folhaPronta(e) {
  const k = Math.round(e * 1e9) + "|" + densidade;
  if (folhaCache?.k == k) return folhaCache.c;
  const c = document.createElement("canvas");
  c.width = Math.ceil(FOLHA.w * e * densidade);
  c.height = Math.ceil(FOLHA.h * e * densidade);
  const a = ctx;
  defineCtx(c.getContext("2d"));
  ctx.scale(densidade, densidade);
  desenhaMapa(e, -FOLHA.x0 * e, -FOLHA.y0 * e);
  defineCtx(a);
  folhaCache = {
    k,
    c,
  };
  return c;
}

// mapa dobrado em 3 colunas por 2 linhas. a: capa, b: coluna direita, c: metade de baixo (0 fechado, 1 aberto)
export function mapaDobrado(cx, cy, e, a, b, c, rot = 0, alto = 5) {
  const pw = (FOLHA.w * e) / 3,
    ph = (FOLHA.h * e) / 2,
    img = folhaPronta(escalaMapa);
  const iw = img.width / 3,
    ih = img.height / 2;
  const face = (i, j, x, y, m, som_) => {
    ctx.save();
    ctx.transform(...m);
    ctx.drawImage(img, i * iw, j * ih, iw, ih, x, y, pw + 0.4, ph + 0.4);
    if (som_ > 0) retangulo(x, y, pw + 0.4, ph + 0.4, `rgba(30,15,60,${som_})`);
    ctx.restore();
  };
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  // centro do conjunto conforme abre
  const larg0 = -pw / 2,
    x1 = mistura(-pw / 2, -pw / 2, 0),
    aa = a * PI,
    ca = Math.cos(aa),
    bb = (1 - b) * PI,
    cc = (1 - c) * PI,
    cb = Math.cos(bb),
    c2 = Math.cos(cc);
  const topo = mistura(-ph / 2, -ph, c),
    y = topo;
  const xa = -pw / 2;
  // sombra
  ctx.fillStyle = corDaSombra();
  const sx0 = xa - (a > 0.5 ? pw * -ca : 0),
    sx1 = xa + pw + (b > 0.5 ? pw * cb : 0),
    sy1 = y + ph + (c > 0.5 ? ph * c2 : 0);
  ctx.fillRect(sx0 + alto, y + alto * 1.6, sx1 - sx0, sy1 - y);
  // linha de baixo, que cai de trás
  if (c > 0.5) {
    const f = c2;
    [
      [0, xa - pw],
      [1, xa],
      [2, xa + pw],
    ].forEach(([i, x]) => face(i, 1, x, 0, [1, 0, 0, f, 0, y + ph], 0.34 * (1 - f)));
  } else if (c > 0) {
  }
  // coluna direita, que sai de trás
  if (b > 0.5) {
    const f = cb;
    face(2, 0, 0, 0, [f, -(1 - f) * 0.22, 0, 1, xa + pw, y], 0.38 * (1 - f));
  }
  face(1, 0, xa, y, [1, 0, 0, 1, 0, 0], 0);
  // capa abre como livro
  if (ca > 0) {
    ctx.save();
    ctx.transform(ca, -(1 - ca) * 0.24, 0, 1, xa, y);
    capa(pw, ph);
    sombraFace(pw, ph, 0.45 * (1 - ca));
    ctx.restore();
  } else {
    const f = -ca;
    ctx.save();
    ctx.transform(f, (1 - f) * 0.24, 0, 1, xa - pw * f, y - (1 - f) * 0.24 * pw);
    ctx.drawImage(img, 0, 0, iw, ih, 0, 0, pw + 0.4, ph + 0.4);
    sombraFace(pw, ph, 0.38 * (1 - f));
    ctx.restore();
  }
  // vincos
  ctx.globalAlpha = 0.5;
  ctx.lineWidth = 1;
  ctx.strokeStyle = "#a893d6";
  if (a > 0.99) {
    traco(
      [
        [xa, y],
        [xa, y + ph * (1 + (c > 0.5 ? c2 : 0))],
      ],
      "#b9a6e6",
      0.8,
    );
  }
  if (b > 0.99)
    traco(
      [
        [xa + pw, y],
        [xa + pw, y + ph * (1 + (c > 0.5 ? c2 : 0))],
      ],
      "#b9a6e6",
      0.8,
    );
  if (c > 0.99)
    traco(
      [
        [xa - pw, y + ph],
        [xa + 2 * pw, y + ph],
      ],
      "#b9a6e6",
      0.8,
    );
  ctx.globalAlpha = 1;
  ctx.restore();
}

export let escalaMapa = 1e-3;

export function medeMapa() {
  const m = estreito ? 0.94 : 0.9;
  escalaMapa = Math.min((largura * m) / FOLHA.w, (altura * 0.95) / FOLHA.h);
}

export function defineFolhaCache(valor) {
  folhaCache = valor;
}
