// Uma animação por projeto, cada uma mostrando o que o projeto faz.
import { lim, trecho, suave, mix, redesenhar } from "./rolagem.js";

const cor = (el, n) => getComputedStyle(el).getPropertyValue(n).trim();
function tela(cv) {
  const d = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight;
  if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
  const c = cv.getContext("2d"); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h);
  return [c, w, h];
}

// Etapas em variáveis CSS: --a, --b... de 0 a 1
export const etapas = (el, partes) => (p) => { for (const [n, a, b] of partes) el.style.setProperty(`--${n}`, suave(trecho(p, a, b)).toFixed(3)); };

// Brasil: 5.570 linhas de planilha viram mapa
export function brasil(sec) {
  const cv = sec.querySelector("canvas");
  let M = null;
  fetch("lab/cnefe/dados.json").then((r) => r.json()).then((d) => {
    const [la, lo, en] = ["lat", "lon", "end"].map((n) => d.campos.indexOf(n));
    M = d.municipios.map((m, i) => ({ x: m[lo], y: m[la], e: m[en], i, s: ((i * 7919) % 5570) / 5570 })).filter((m) => m.x < -33);
    M.sort((a, b) => a.e - b.e); redesenhar();
  }).catch(() => {});
  return (p) => {
    const [c, w, h] = tela(cv); if (!M) return;
    const estreito = innerWidth <= 960;
    const lado = estreito ? Math.min(w, h) * 0.98 : Math.min(h * 0.92, w * 0.56), cx = estreito ? w * 0.52 : w * 0.7, cy = estreito ? h * 0.5 : h * 0.52;
    const luz = cor(sec, "--luz"), base = cor(sec, "--tinta");
    const colunas = estreito ? 62 : 90, linhas = Math.ceil(5570 / colunas), lw = estreito ? w : w * 0.52, lx = estreito ? 0 : w * 0.45, ly = estreito ? h * 0.03 : h * 0.13, lh = (estreito ? h * 0.92 : h * 0.76) / linhas;
    const brilho = trecho(p, 0.62, 0.95);
    for (const passada of [0, 1]) {
      c.fillStyle = passada ? luz : base;
      for (const m of M) {
        const grande = m.e > 60000;
        if (grande !== !!passada) continue;
        const col = m.i % colunas, lin = Math.floor(m.i / colunas);
        const onda = 0.04 + (lin / linhas) * 0.3 + m.s * 0.1, t = suave(trecho(p, onda, onda + 0.26));
        const x0 = lx + (col / colunas) * lw, y0 = ly + lin * lh;
        const x1 = cx + ((m.x + 54) * 0.97 / 40) * lado, y1 = cy - ((m.y + 14.2) / 40) * lado;
        const arco = Math.sin(Math.PI * t) * (m.s - 0.5) * lado * 0.55;
        const x = mix(x0, x1, t) + arco, y = mix(y0, y1, t) - Math.abs(arco) * 0.5;
        const r = grande ? mix(1.6, Math.min(13, 2 + Math.sqrt(m.e) / 150) * (lado / 800), brilho) : mix(1.5, lado / 640 + 0.3, t);
        c.globalAlpha = passada ? mix(0.75, 0.92, brilho) : mix(0.4, 0.9, t);
        if (t < 0.02) c.fillRect(x, y, (lw / colunas) * 0.72, Math.max(1.4, lh * 0.45));
        else if (!grande) c.fillRect(x - r, y - r, r * 1.8, r * 1.8);
        else { c.beginPath(); c.arc(x, y, r, 0, 6.283); c.fill(); }
      }
    }
    c.globalAlpha = 1;
  };
}

// Simulador: a mesma cópia de 256 bytes, no mesmo relógio
export function corrida(q, medida) {
  const cv = q.querySelector("canvas"), $ = (id) => document.getElementById(id);
  return (p) => {
    const [c, w, h] = tela(cv), ciclo = Math.round(suave(p) * medida.cpu);
    const placa = cor(q, "--linha"), luz = cor(q, "--luz"), tinta = cor(q, "--tinta");
    const feitos = [Math.floor(lim(ciclo / medida.cpu) * 256), Math.floor(lim(ciclo / medida.dma) * 256)];
    const L = w * 0.48, n = 16, t = Math.min(L, h) / n;
    [0, w - t * n].forEach((x0, k) => {
      for (let i = 0; i < 256; i++) {
        const x = x0 + (i % n) * t, y = Math.floor(i / n) * t, on = i < feitos[k];
        c.fillStyle = on ? (k ? luz : tinta) : placa;
        const f = on ? lim(feitos[k] - i, 0, 6) / 6 : 1, g = t * 0.1 + (on ? (1 - f) * t * -0.12 : 0);
        c.fillRect(x + g, y + g, t - 2 * g, t - 2 * g);
      }
    });
    $("r-cpu").textContent = feitos[0]; $("r-dma").textContent = feitos[1]; $("r-ciclo").textContent = ciclo.toLocaleString("pt-BR");
  };
}

// NEXO: os registros são cifrados caractere por caractere e abertos de novo pela senha
export function cofre(q) {
  const LIN = ["Padaria Aurora     | visita  | 12/01", "Oficina Dois Irmãos| retorno | 12/01", "Mercado Boa Vista  | recibo  | 13/01", "Estúdio Nove       | visita  | 14/01", "Papelaria Central  | carta   | 14/01", "Clínica Vale Verde | retorno | 15/01", "Gráfica Horizonte  | recibo  | 16/01"];
  const HEX = "0123456789abcdef", pre = q.querySelector("pre"), estado = q.querySelector(".estado");
  return (p) => {
    const vai = trecho(p, 0.2, 0.52), volta = trecho(p, 0.72, 0.95), tot = LIN.length * 37;
    pre.innerHTML = LIN.map((l, j) => {
      let s = "", modo = null;
      [...l].forEach((ch, i) => {
        const o = ((j * 37 + i) * 131 % tot) / tot, cif = o < vai && o >= volta;
        if (cif !== modo) { s += modo === null ? "" : "</span>"; s += cif ? '<span class="c">' : "<span>"; modo = cif; }
        s += cif ? HEX[(i * 7 + j * 13 + Math.floor(p * 90)) % 16] : ch;
      });
      return `${s}</span>`;
    }).join("\n");
    const e = vai < 0.05 ? "Aberto na tela" : volta > 0.9 ? "Aberto com a senha" : vai < 1 ? "Cifrando com AES-256" : "É isto que fica salvo";
    if (estado.textContent !== e) estado.textContent = e;
  };
}
