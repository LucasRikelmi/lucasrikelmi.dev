// Goiânia em pontos do CNEFE 2022: da cidade inteira até as portas em volta da Av. T-63, 1200.
// goiania.bin: pares Int16 (x, y) em passos de 0,7 m a partir do ponto estimado. Primeiro a avenida, depois a vizinhança
// completa e por fim uma amostra do resto da cidade.
import { trecho, suave, mix } from "./rolagem.js";

const AVENIDA = 422, PERTO = 7101, U = 0.7;
// Eixo de cada rua, ajustado aos próprios pontos: nome, centro, ângulo, começo e fim em metros
const RUAS = [["Av. T-63", 102, -10, -0.035, -466, 407], ["Rua C-235", -143, 97, 1.335, -385, 207], ["Rua T-38", 186, -9, 1.52, -343, 348], ["Av. T-4", 317, 20, 1.526, -386, 328], ["Av. T-15", -34, 84, 1.489, -388, 254], ["Av. T-5", 76, 43, 1.545, -357, 318], ["Rua T-62", 5, -204, -0.032, -195, 354], ["Rua T-64", 259, 159, -0.108, -290, 258], ["Rua C-259", -212, 84, 1.459, -236, 260], ["Rua C-258", -290, 128, 1.554, -183, 229], ["Rua C-257", -374, 166, 1.607, -191, 121], ["Rua T-37", 425, 30, 1.517, -404, 287]];
const PORTAS = [["1196", -21, 6], ["1202", 8, 1]];

export function mapa(cv, pronto) {
  let P = null, ultimo = "", antes = 0;
  const c = cv.getContext("2d");
  fetch("assets/dados/goiania.bin").then((r) => r.arrayBuffer()).then((b) => { P = new Int16Array(b); ultimo = ""; pronto(); }).catch(() => {});
  return (zoom, achou, estreito) => {
    const chave = `${zoom.toFixed(4)}|${achou.toFixed(3)}|${estreito}|${!!P}`; if (chave === ultimo) return; ultimo = chave;
    const L = estreito ? 1088 : 1632, k = L / 1088, w = 1088, h = 680;
    if (cv.width !== L) { cv.width = L; cv.height = L * 0.625; }
    c.setTransform(k, 0, 0, k, 0, 0); c.fillStyle = "#070b3d";
    // Em movimento o fundo cobre só parte do quadro anterior e os pontos deixam rastro; parado ou em salto, limpa tudo
    const salto = Math.abs(zoom - antes); c.globalAlpha = salto > 0.08 ? 1 : 1 - Math.min(0.55, salto * 40); antes = zoom; c.fillRect(0, 0, w, h); c.globalAlpha = 1;
    if (!P) return;
    const t = suave(zoom), longe = 50000, final = estreito ? 520 : 400, vista = longe * (final / longe) ** t, e = w / vista;
    const f = (vista - final) / (longe - final), cx = -3000 * f, cy = -4000 * f;
    const X = (x) => w / 2 + (x - cx) * e, Y = (y) => h / 2 + (y - cy) * e;
    const porta = 5 * e;
    const pontos = (de, ate, lado) => { for (let i = de; i < ate; i++) { const x = X(P[2 * i] * U), y = Y(P[2 * i + 1] * U); if (x > -20 && x < w + 20 && y > -20 && y < h + 20) c.fillRect(x - lado / 2, y - lado / 2, lado, lado); } };
    const nomes = trecho(zoom, 0.68, 0.86);
    const ruas = (usa) => RUAS.forEach(([n, x, y, a, t0, t1], i) => { c.save(); c.translate(X(x), Y(y)); c.rotate(a); usa(n, i, t0 * e, t1 * e, a); c.restore(); });
    if (nomes > 0) { c.globalAlpha = nomes; ruas((n, i, de, ate) => { c.fillStyle = i ? "#1b2470" : "#3a3f1f"; c.fillRect(de, -5.5 * e, ate - de, 11 * e); }); }
    c.fillStyle = "#fff"; c.globalAlpha = mix(0.75, 0.5, t);
    pontos(AVENIDA + PERTO, estreito ? AVENIDA + PERTO + 15000 : P.length / 2, Math.max(1.5, Math.min(porta, 5)));
    c.globalAlpha = mix(0.6, 0.42, t); // A vizinhança tem todos os pontos; de longe entra só a mesma fração do resto da cidade
    const parte = mix(0.055, 1, trecho(Math.log(14000 / vista), 0, 1.7)); pontos(AVENIDA, AVENIDA + Math.round(PERTO * parte), Math.max(1.1, porta));
    c.globalAlpha = 1; c.fillStyle = "#ffd91a"; pontos(0, AVENIDA, Math.max(2.4, porta));

    if (nomes > 0) {
      c.font = `700 ${estreito ? 30 : 19}px Archivo, sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.globalAlpha = nomes;
      // O nome fica no trecho da rua que está à vista, longe do ponto
      ruas((n, i, de, ate, a) => { const d = (a > 0.8 ? (-80 - RUAS[i][2]) / Math.sin(a) : 130 - RUAS[i][1]) * e; if (d < de || d > ate) return; c.translate(d, 0); if (a > 0.8) c.rotate(Math.PI); c.fillStyle = i ? "#d5daff" : "#ffd91a"; c.fillText(n, 0, 0); });
    }
    if (achou > 0) {
      const g = trecho(achou, 0, 0.35), r = trecho(achou, 0.35, 1);
      c.font = `800 ${estreito ? 40 : 30}px Archivo, sans-serif`; c.textAlign = "center"; c.textBaseline = "middle";
      PORTAS.forEach(([n, x, y], i) => { const px = X(x) + (i ? 1 : -1) * (estreito ? 58 : 40), py = Y(y) + (i ? 1 : -1) * (estreito ? 74 : 52), l = estreito ? 104 : 80; c.globalAlpha = g; c.fillStyle = "#fff"; c.beginPath(); c.roundRect(px - l / 2, py - l * 0.27, l, l * 0.54, 8); c.fill(); c.fillStyle = "#0a1173"; c.fillText(n, px, py + 2); });
      if (r > 0) {
        c.globalAlpha = r; const raio = 17 * e * mix(3.2, 1, suave(r));
        c.beginPath(); c.arc(X(0), Y(0), raio, 0, 7); c.fillStyle = "rgb(255 217 26 / .22)"; c.fill(); c.lineWidth = 4; c.strokeStyle = "#ffd91a"; c.stroke();
        const y = Y(0) - (1 - suave(r)) * 260; c.beginPath(); c.moveTo(X(0), y); c.bezierCurveTo(X(0) - 40, y - 48, X(0) - 34, y - 92, X(0), y - 92); c.bezierCurveTo(X(0) + 34, y - 92, X(0) + 40, y - 48, X(0), y); c.fillStyle = "#ffd91a"; c.fill(); c.strokeStyle = "#070b3d"; c.stroke();
        c.beginPath(); c.arc(X(0), y - 60, 11, 0, 7); c.fillStyle = "#070b3d"; c.fill();
      }
      c.globalAlpha = 1;
    }
  };
}
