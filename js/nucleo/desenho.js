// Peças comuns do desenho: folha de papel com sombra, textos, traços, carimbo e cache
import { TINTAS, corDaSombra } from "./cores.js";
import { PI, freia, limita, mistura } from "./numeros.js";
import { altura, ctx, defineCtx, densidade, largura } from "./palco.js";

// opções: p peso, e largura da fonte, a alinhamento, c cor, max largura máxima, h contorno
export function texto(s, x, y, t, o = {}) {
  ctx.font = `${o.p || 600} ${t}px Archivo, sans-serif`;
  ctx.fontStretch = o.e || "normal";
  ctx.textAlign = o.a || "left";
  ctx.textBaseline = o.b || "alphabetic";
  ctx.fillStyle = o.c || TINTAS.tinta;
  if (o.max) {
    const w = ctx.measureText(s).width;
    if (w > o.max) {
      ctx.font = `${o.p || 600} ${(t * o.max) / w}px Archivo, sans-serif`;
      ctx.fontStretch = o.e || "normal";
    }
  }
  if (o.h) {
    ctx.lineJoin = "round";
    ctx.lineWidth = o.hl || t * 0.28;
    ctx.strokeStyle = o.h;
    ctx.strokeText(s, x, y);
  }
  ctx.fillText(s, x, y);
}

export const retangulo = (x, y, w, h, f, r = 0) => {
  ctx.beginPath();
  r ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h);
  ctx.fillStyle = f;
  ctx.fill();
};

export const traco = (pts, c, l, fecha) => {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  if (fecha) ctx.closePath();
  ctx.strokeStyle = c;
  ctx.lineWidth = l;
  ctx.lineJoin = ctx.lineCap = "round";
  ctx.stroke();
};

// folha sobre a mesa: origem no centro, sombra chapada que cresce com a altura
export function folhaDePapel(w, h, o, fn) {
  ctx.save();
  const a = o.alto ?? 3;
  const s = o.s ?? 1;
  ctx.translate(o.x, o.y);
  if (o.sombra !== 0) {
    ctx.save();
    ctx.translate(a * 1.2, a * 1.7);
    ctx.rotate(o.r || 0);
    ctx.scale(s, s);
    retangulo(-w / 2, -h / 2, w, h, corDaSombra());
    ctx.restore();
  }
  ctx.rotate(o.r || 0);
  ctx.scale(s * (o.sx ?? 1), s);
  if (o.cor !== 0) retangulo(-w / 2, -h / 2, w, h, o.cor || TINTAS.papel);
  ctx.translate(-w / 2, -h / 2);
  fn && fn(w, h);
  ctx.restore();
}

// candeia: pires de barro, alça, bico e chama
export function lampada(x, y, s, luz = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(-46, 6);
  ctx.bezierCurveTo(-40, 34, -14, 40, 4, 40);
  ctx.bezierCurveTo(30, 40, 46, 26, 62, 4);
  ctx.bezierCurveTo(48, 9, 36, 9, 26, 6);
  ctx.closePath();
  ctx.fillStyle = TINTAS.lil;
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-9, 6, 37, 7, 0, 0, 7);
  ctx.fillStyle = TINTAS.roxo;
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-9, 7.4, 29, 4.4, 0, 0, 7);
  ctx.fillStyle = TINTAS.noite;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-43, 13);
  ctx.bezierCurveTo(-72, 4, -74, 34, -34, 29);
  ctx.strokeStyle = TINTAS.lil;
  ctx.lineWidth = 6.5;
  ctx.lineCap = "round";
  ctx.stroke();
  retangulo(-22, 40, 40, 6, TINTAS.lil, 2);
  retangulo(-28, 46, 52, 5, TINTAS.roxo, 2);
  traco(
    [
      [30, 8],
      [50, 5],
      [57, 0],
    ],
    "#f8f5fd",
    3.4,
  );
  if (luz > 0) {
    ctx.translate(58, 1);
    ctx.scale(luz, luz);
    ctx.beginPath();
    ctx.moveTo(0, 2);
    ctx.bezierCurveTo(-15, -8, -9, -24, 2, -44);
    ctx.bezierCurveTo(5, -28, 16, -20, 12, -7);
    ctx.bezierCurveTo(10, 1, 4, 3, 0, 2);
    ctx.fillStyle = TINTAS.sol;
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(1, 0);
    ctx.bezierCurveTo(-6, -6, -3, -13, 2, -21);
    ctx.bezierCurveTo(4, -13, 8, -9, 6, -4);
    ctx.closePath();
    ctx.fillStyle = "#fff3d2";
    ctx.fill();
  }
  ctx.restore();
}

export function manuscrito(t, x, y, q, c, al = "left") {
  ctx.font = `400 ${q}px Mao, cursive`;
  ctx.fontStretch = "normal";
  ctx.textAlign = al;
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = c;
  ctx.fillText(t, x, y);
}

// desenho que não muda entre quadros fica guardado na resolução em que aparece
export const CACHE = new Map();

export function emCache(k, w, h, esc, fn, f = 1) {
  let c = CACHE.get(k);
  const id = [w, h, esc, densidade].map((v) => v.toFixed(2)).join();
  if (c?.id != id) {
    c = document.createElement("canvas");
    c.id = id;
    c.width = Math.ceil(w * esc * densidade);
    c.height = Math.ceil(h * esc * densidade);
    const a = ctx;
    defineCtx(c.getContext("2d"));
    ctx.scale(esc * densidade, esc * densidade);
    fn();
    defineCtx(a);
    CACHE.set(k, c);
  }
  ctx.drawImage(c, 0, 0, w * f, h * f);
}

export const sombraFace = (w, h, a) => {
  if (a > 0) retangulo(0, 0, w, h, `rgba(30,15,60,${a})`);
};

export function alfinete(x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-4, -14, -17, -20, -17, -33);
  ctx.arc(0, -33, 17, PI, 0);
  ctx.bezierCurveTo(17, -20, 4, -14, 0, 0);
  ctx.fillStyle = TINTAS.sol;
  ctx.fill();
  ctx.strokeStyle = TINTAS.tinta;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, -33, 6.5, 0, 7);
  ctx.fillStyle = TINTAS.tinta;
  ctx.fill();
  ctx.restore();
}

export function carimbo(s, x, y, f, c, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.13);
  const k = mistura(1.7, 1, freia(f));
  ctx.scale(k, k);
  ctx.globalAlpha *= limita(f * 2);
  ctx.font = `900 ${t}px Archivo`;
  ctx.fontStretch = "condensed";
  const w = ctx.measureText(s).width + t;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -t * 0.86, w, t * 1.72, 4);
  ctx.lineWidth = t * 0.12;
  ctx.strokeStyle = c;
  ctx.stroke();
  texto(s, 0, t * 0.36, t, {
    p: 900,
    e: "condensed",
    c,
    a: "center",
  });
  ctx.restore();
}

export const FOTOS = {};

export const junto = (px, py, z, fn) => {
  ctx.save();
  ctx.translate(px, py);
  ctx.scale(z, z);
  ctx.translate(-largura / 2, -altura / 2);
  fn();
  ctx.restore();
};

export function etiqueta(s, x, y, q, r = 0, f = TINTAS.sol) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(r);
  ctx.font = `800 ${12.5 * q}px Archivo, sans-serif`;
  ctx.fontStretch = "normal";
  const w = ctx.measureText(s).width + 16 * q,
    h = 22 * q;
  retangulo(-w / 2 + 2 * q, -h / 2 + 3 * q, w, h, corDaSombra());
  retangulo(-w / 2, -h / 2, w, h, f);
  texto(s, 0, 4.5 * q, 12.5 * q, {
    p: 800,
    a: "center",
  });
  ctx.restore();
}

export function foto(im, w, h, o) {
  folhaDePapel(w + 14, h + 14, o, () => {
    if (im?.complete && im.naturalWidth) ctx.drawImage(im, 7, 7, w, h);
    else retangulo(7, 7, w, h, "#0b1626");
  });
}
