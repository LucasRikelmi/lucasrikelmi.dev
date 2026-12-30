// Lê a geometria compactada: inteiros de 16 bits em base64, cada ponto como diferença do anterior
import { GEOMETRIA } from "../dados/geometria.js";

export const decodifica = (s, Tp) => {
  const b = atob(s),
    u = new Uint8Array(b.length);
  for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
  return Tp === Uint8Array ? u : new Tp(u.buffer);
};

export const leLinhas = (s, q) => {
  const a = decodifica(s, Int16Array),
    o = [];
  for (let i = 0; i < a.length;) {
    const n = a[i++],
      l = [];
    let x = 0,
      y = 0;
    for (let k = 0; k < n; k++) {
      x += a[i++];
      y += a[i++];
      l.push([x * q, y * q]);
    }
    o.push(l);
  }
  return o;
};

export const caminho = (ls, fecha) => {
  const p = new Path2D();
  for (const l of ls) {
    l.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
    if (fecha) p.closePath();
  }
  return p;
};

// Brasil em pontos de luz
export const contornoBrasil = caminho(leLinhas(GEOMETRIA.contornoBrasil, 0.005));

export const divisasBrasil = caminho(leLinhas(GEOMETRIA.divisasBrasil, 0.005));

export const pontosMunicipios = leLinhas(GEOMETRIA.pontosMunicipios, 0.01)[0];

export const valoresMunicipios = decodifica(GEOMETRIA.valoresMunicipios, Uint8Array);

export const TOTAL_MUNICIPIOS = pontosMunicipios.length;
