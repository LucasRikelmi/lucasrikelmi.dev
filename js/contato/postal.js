// Desenho do cartão-postal, do selo e do fecho
import { cera } from "../cenas/nexo.js";
import { CASA, NOMES_CIDADES, kmDe, zona } from "./cidades.js";
import { TINTAS, corDaSombra } from "../nucleo/cores.js";
import { defineFolhaCache } from "../cenas/mapa.js";
import { repinta } from "../interface/rolagem.js";
import { contornoBrasil, divisasBrasil, pontosMunicipios } from "../nucleo/dados.js";
import { CACHE, lampada, manuscrito, retangulo, texto, traco } from "../nucleo/desenho.js";
import { PI, freia, limita, milhar, suave, trecho } from "../nucleo/numeros.js";
import { ctx, defineCtx, semMovimento, tema } from "../nucleo/palco.js";

export const cartao = document.getElementById("postal");

export const porId = (i) => document.getElementById(i);

export let origem = -1;

let arco = 0;

let quadroDoArco = 0;

let surpresa = 0;

export let fecho = 0;

export function desenhaPostal() {
  const w = cartao.clientWidth,
    h = cartao.clientHeight,
    d = Math.min(3, devicePixelRatio || 1);
  if (!w) return;
  cartao.width = w * d;
  cartao.height = h * d;
  const ant_ = ctx;
  defineCtx(cartao.getContext("2d"));
  ctx.scale(d, d);
  const u = Math.min(w / 360, h / 430),
    cw = w - 9 * u,
    chh = h - 12 * u;
  retangulo(7 * u, 10 * u, cw, chh, corDaSombra());
  retangulo(0, 0, cw, chh, tema == "candeia" ? "#ffe6b8" : TINTAS.papel);
  const mh = chh * 0.53;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, cw, mh);
  ctx.clip();
  retangulo(0, 0, cw, mh, tema == "candeia" ? "#7a4308" : TINTAS.roxo);
  const e = (mh * 0.93) / 39.5,
    ox = cw * 0.36 + 54.3 * 0.97 * e,
    oy = mh * 0.5 - 14.2 * e;
  ctx.save();
  ctx.translate(ox, oy);
  ctx.scale(e, e);
  ctx.fillStyle = tema == "candeia" ? "#a8651a" : "#7c55dc";
  ctx.fill(contornoBrasil);
  ctx.strokeStyle = "rgba(255,255,255,.35)";
  ctx.lineWidth = 0.7 / e;
  ctx.stroke(divisasBrasil);
  ctx.restore();
  const pt = (i) => [ox + pontosMunicipios[i][0] * e, oy + pontosMunicipios[i][1] * e],
    [ax, ay] = pt(CASA);
  if (origem >= 0) {
    const [bx, by] = pt(origem),
      k = suave(arco),
      mx = (ax + bx) / 2,
      my = (ay + by) / 2 - Math.hypot(ax - bx, ay - by) * 0.32 - 8 * u,
      p = [];
    for (let i = 0; i <= 40 * k; i++) {
      const t = i / 40;
      p.push([
        (1 - t) ** 2 * bx + 2 * t * (1 - t) * mx + t * t * ax,
        (1 - t) ** 2 * by + 2 * t * (1 - t) * my + t * t * ay,
      ]);
    }
    if (p.length > 1) {
      ctx.setLineDash([5 * u, 4 * u]);
      traco(p, TINTAS.sol, 2.2 * u);
      ctx.setLineDash([]);
    }
    ctx.beginPath();
    ctx.arc(bx, by, 4 * u, 0, 7);
    ctx.fillStyle = "#fff";
    ctx.fill();
    if (arco >= 1) {
      const km = Math.round(kmDe(origem));
      const zn = zona(origem);
      texto(zn == 3 ? "aqui do lado" : milhar(km) + " km", cw - 14 * u, mh - 38 * u, 27 * u, {
        p: 900,
        e: "extra-condensed",
        a: "right",
        c: "#fff",
      });
      if (zn) {
        ctx.globalAlpha = trecho(surpresa, 0.68, 0.9);
        manuscrito(
          ["", "cuidado com o espinho", "é logo ali", "a gente se esbarra por aí"][zn],
          cw - 14 * u,
          mh - 15 * u,
          25 * u,
          TINTAS.sol,
          "right",
        );
        ctx.globalAlpha = 1;
      } else
        texto("até Aparecida", cw - 14 * u, mh - 20 * u, 11.5 * u, {
          p: 600,
          a: "right",
          c: "#fff",
        });
    }
  }
  ctx.beginPath();
  ctx.arc(ax, ay, 5 * u, 0, 7);
  ctx.fillStyle = TINTAS.sol;
  ctx.fill();
  ctx.strokeStyle = TINTAS.tinta;
  ctx.lineWidth = 1.5 * u;
  ctx.stroke();
  ctx.restore();
  // selo
  {
    const sw = 62 * u,
      sh = 74 * u,
      sx = cw - sw - 14 * u,
      sy = 14 * u;
    const zn = arco >= 1 ? zona(origem) : 0,
      gi = zn ? suave(trecho(surpresa, 0, 0.68)) * PI * 5 : 0,
      vf = gi > PI * 4.5 ? -1 : 1;
    ctx.save();
    ctx.translate(sx + sw / 2, sy);
    ctx.scale(Math.max(0.02, Math.abs(Math.cos(gi))), 1);
    ctx.translate(-sw / 2, 0);
    retangulo(0, 0, sw, sh, TINTAS.papel);
    const n = 9;
    ctx.fillStyle = tema == "candeia" ? "#7a4308" : TINTAS.roxo;
    for (let i = 0; i <= n; i++)
      [
        [(i * sw) / n, 0],
        [(i * sw) / n, sh],
      ].forEach(([x, y]) => {
        ctx.beginPath();
        ctx.arc(x, y, 1.9 * u, 0, 7);
        ctx.fill();
      });
    for (let i = 0; i <= 10; i++)
      [
        [0, (i * sh) / 10],
        [sw, (i * sh) / 10],
      ].forEach(([x, y]) => {
        ctx.beginPath();
        ctx.arc(x, y, 1.9 * u, 0, 7);
        ctx.fill();
      });
    retangulo(6 * u, 6 * u, sw - 12 * u, sh - 12 * u, TINTAS.tinta);
    vf < 0 ? pequi(sw / 2, sh * 0.42, u) : lampada(sw / 2 - 1 * u, sh * 0.47, 0.29 * u);
    texto(vf < 0 ? "pequi" : "Goiás", sw / 2, sh - 11 * u, 10.5 * u, {
      p: 800,
      a: "center",
      c: "#fff",
      e: "condensed",
    });
    ctx.restore();
    const cb = zn ? trecho(surpresa, 0.74, 0.9) : 0;
    if (cb > 0) carimboPostal(sx - 33 * u, sy + sh * 0.5, u * (1 + 1.1 * (1 - freia(cb))), cb);
  }
  // recado
  const as = document.querySelector("input[name=as]:checked").value,
    m = porId("msg").value.trim(),
    q = tema == "candeia" ? "#6b3204" : TINTAS.roxo;
  let y = mh + 36 * u;
  manuscrito("Lucas, é sobre " + as + ".", 18 * u, y, 31 * u, q);
  y += 31 * u;
  ctx.font = `400 ${27 * u}px Mao`;
  const ls = [];
  for (const par_ of (m || "...").split("\n")) {
    let l = "";
    for (const x of par_.split(/\s+/)) {
      if (ctx.measureText(l + x).width > cw - 36 * u && l) {
        ls.push(l);
        l = "";
      }
      l += x + " ";
    }
    ls.push(l);
  }
  const cabe = Math.max(1, Math.floor((chh - y - 30 * u) / (23 * u)));
  ls.slice(0, cabe).forEach((l, i) =>
    manuscrito(
      i == cabe - 1 && ls.length > cabe ? l.trim() + "..." : l,
      18 * u,
      y + i * 23 * u,
      27 * u,
      TINTAS.tinta,
    ),
  );
  manuscrito(origem >= 0 ? "de " + NOMES_CIDADES[origem] : "", cw - 18 * u, chh - 14 * u, 26 * u, q, "right");
  if (fecho > 0) fechaCartao(w, h, d, u, cw, chh, mh);
  defineCtx(ant_);
}

function pequi(x, y, u) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(u, u);
  const c = (r, f, a = 0, b = 0, k = 1) => {
    ctx.beginPath();
    ctx.ellipse(a, b, r, r * k, -0.25, 0, 7);
    ctx.fillStyle = f;
    ctx.fill();
  };
  c(19, "#4f8a3c");
  c(16, "#dfe7b0");
  c(11.5, "#ffc02e", 0, 0, 0.92);
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * PI * 2;
    traco(
      [
        [Math.cos(a) * 7, Math.sin(a) * 6.4],
        [Math.cos(a) * 9.6, Math.sin(a) * 8.8],
      ],
      "#9a5a08",
      1.1,
    );
  }
  c(5, "#e39a12", 0, 0, 0.92);
  ctx.beginPath();
  ctx.moveTo(10, -15);
  ctx.quadraticCurveTo(15, -27, 25, -22);
  ctx.quadraticCurveTo(21, -12, 10, -15);
  ctx.fillStyle = "#6fae52";
  ctx.fill();
  ctx.restore();
}

function carimboPostal(x, y, u, a) {
  ctx.save();
  ctx.globalAlpha = a * 0.95;
  ctx.translate(x, y);
  ctx.rotate(-0.24);
  ctx.scale(u, u);
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 1.8;
  [23, 18].forEach((r) => {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, 7);
    ctx.stroke();
  });
  for (let j = -2; j <= 2; j++) {
    ctx.beginPath();
    for (let i = 0; i <= 11; i++) {
      const X = -26 - i * 2.2,
        Y = j * 6 + Math.sin(i * 0.8) * 1.8;
      i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y);
    }
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }
  texto("DE", 0, -1, 10, {
    p: 900,
    a: "center",
    c: "#fff",
    e: "condensed",
  });
  texto("CASA", 0, 9.5, 11, {
    p: 900,
    a: "center",
    c: "#fff",
    e: "condensed",
  });
  ctx.restore();
}

// ao enviar, a metade do recado sobe por cima do mapa e leva o lacre
const copiaDoCartao = document.createElement("canvas");

function fechaCartao(w, h, d, u, cw, chh, mh) {
  copiaDoCartao.width = cartao.width;
  copiaDoCartao.height = cartao.height;
  copiaDoCartao.getContext("2d").drawImage(cartao, 0, 0);
  ctx.clearRect(0, 0, w, h);
  const c = Math.cos(suave(trecho(fecho, 0, 0.55)) * PI),
    fh = chh - mh,
    dy = suave(trecho(fecho, 0.1, 0.6)) * fh * 0.5,
    im = (y, a, Y, b) => ctx.drawImage(copiaDoCartao, 0, y * d, cw * d, a * d, 0, Y, cw, b);
  ctx.save();
  ctx.translate(0, dy);
  retangulo(7 * u, 10 * u, cw, mh + Math.max(0, c) * fh, corDaSombra());
  im(0, mh, 0, mh);
  if (c > 0) {
    im(mh, fh, mh, fh * c);
    retangulo(0, mh, cw, fh * c, `rgba(20,8,40,${0.3 * (1 - c)})`);
  } else {
    ctx.save();
    ctx.transform(1, 0, 0, -c, 0, mh + fh * c);
    retangulo(0, 0, cw, fh, tema == "candeia" ? "#ffe6b8" : TINTAS.papel);
    const q = tema == "candeia" ? "#6b3204" : TINTAS.roxo;
    traco(
      [
        [0, 0],
        [cw, 0],
      ],
      "rgba(30,15,60,.25)",
      1.5 * u,
    );
    manuscrito("Para Lucas Rikelmi", 22 * u, fh * 0.58, 36 * u, q);
    manuscrito("Aparecida de Goiânia, GO", 22 * u, fh * 0.58 + 31 * u, 29 * u, TINTAS.tinta);
    [8, 39].forEach((y) =>
      traco(
        [
          [22 * u, fh * 0.58 + y * u],
          [cw - 22 * u, fh * 0.58 + y * u],
        ],
        "#cfc3ec",
        1.2 * u,
      ),
    );
    retangulo(0, 0, cw, fh, `rgba(20,8,40,${0.3 * (1 + c)})`);
    ctx.restore();
  }
  const l = trecho(fecho, 0.6, 0.8);
  if (l > 0) {
    const b = 1 + 0.1 * Math.sin(trecho(fecho, 0.8, 1) * PI);
    ctx.save();
    ctx.translate(cw / 2, mh - fh + 4 * u);
    ctx.rotate(-0.12);
    ctx.scale(u * 1.05 * b, u * 1.05 * b);
    cera(freia(l), trecho(fecho, 0.8, 0.86), "L");
    ctx.restore();
  }
  ctx.restore();
}

export function animaPostal() {
  cancelAnimationFrame(quadroDoArco);
  const t0 = performance.now();
  arco = semMovimento ? 1 : 0;
  const f = (t) => {
    arco = semMovimento ? 1 : limita((t - t0) / 900);
    surpresa = zona(origem) ? (semMovimento ? 1 : limita((t - t0 - 900) / 2200)) : 0;
    desenhaPostal();
    if (arco < 1 || (zona(origem) && surpresa < 1)) quadroDoArco = requestAnimationFrame(f);
  };
  quadroDoArco = requestAnimationFrame(f);
}

export function defineOrigem(valor) {
  origem = valor;
}

export function defineFecho(valor) {
  fecho = valor;
}

export function iniciaPostal() {
  new ResizeObserver(() => desenhaPostal()).observe(cartao);
  Promise.all([document.fonts.load("400 30px Mao"), document.fonts.load("900 30px Archivo")]).then(() => {
    defineFolhaCache(null);
    CACHE.clear();
    repinta();
    desenhaPostal();
  });
}
