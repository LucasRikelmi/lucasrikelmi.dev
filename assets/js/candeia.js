// Filme do Candeia: uma pergunta desce da conversa até o ponto no mapa e volta com a margem de erro.
// O resultado é o do motor para "Av. T-63, 1200" em Goiânia: interpolação entre 1196 e 1202, raio de 17 m.
import { anima, trecho, suave, mix, redesenhar } from "./rolagem.js";
import { por, mostrar, janela, camera } from "./palco.js";
import { mapa } from "./mapa.js";

const VAO = 250, NIVEL = { conversa: 0, mcp: 1, motor: 2, mapa: 3 };
const ABERTO = { rx: 58, rz: -42, s: 0.55, f: [0, 0, 1.5], o: [0.1, 0.04] };
const LARGO = [
  { p: 0, rx: 56, rz: -40, s: 0.72, f: [0, 0, 0.1], o: [0.225, 0.075] },
  { p: 0.08, rx: 0, rz: 0, s: 0.95, f: [0, 0, 0], o: [0, 0.085] },
  { p: 0.15, rx: 0, rz: 0, s: 0.95, f: [0, 0, 0], o: [0, 0.085] },
  { p: 0.24, rx: 55, rz: -38, s: 0.78, f: [0, 0, 1], o: [0.2, 0.05] },
  { p: 0.31, rx: 55, rz: -38, s: 0.78, f: [0, 0, 1], o: [0.2, 0.05] },
  { p: 0.38, rx: 50, rz: -30, s: 0.8, f: [0, 0, 2], o: [0.2, 0.06] },
  { p: 0.46, rx: 50, rz: -30, s: 0.8, f: [0, 0, 2], o: [0.2, 0.06] },
  { p: 0.55, rx: 0, rz: 0, s: 1.03, cheio: true, f: [0, 0, 3], o: [0, 0.03] },
  { p: 0.79, rx: 0, rz: 0, s: 1.03, cheio: true, f: [0, 0, 3], o: [0, 0.03] },
  { p: 0.86, rx: 0, rz: 0, s: 0.95, f: [0, 0, 0], o: [0, 0.085] },
  { p: 0.91, rx: 0, rz: 0, s: 0.95, f: [0, 0, 0], o: [0, 0.085] },
  { p: 0.97, ...ABERTO }, { p: 1, ...ABERTO },
];
const FIM = { s: 0.49, o: [-0.155, -0.2] };
const ESTREITO = LARGO.map((k, i) => ({ ...k, ...[
  { s: 0.72, o: [0.03, 0.31] }, { s: 0.86, o: [0, -0.1] }, { s: 0.86, o: [0, -0.1] },
  { s: 0.72, o: [0, -0.1] }, { s: 0.72, o: [0, -0.1] }, { s: 0.74, o: [0, -0.1] }, { s: 0.74, o: [0, -0.1] },
  {}, {}, { s: 0.86, o: [0, -0.1] }, { s: 0.86, o: [0, -0.1] }, FIM, FIM][i] }));
const JANELAS = [[0.07, 0.09, 0.14, 0.165], [0.215, 0.245, 0.305, 0.33], [0.36, 0.385, 0.45, 0.475], [0.545, 0.565, 0.62, 0.64], [0.695, 0.715, 0.785, 0.805], [0.855, 0.87, 0.9, 0.92]];

export function candeia(sec) {
  const $ = (s) => sec.querySelector(s), palco = $(".palco"), cx3d = $(".cena3d");
  const placas = Object.fromEntries(Object.keys(NIVEL).map((n) => [n, $(`.placa.${n}`)]));
  const etiquetas = [...sec.querySelectorAll(".etiquetas li")], falas = [...sec.querySelectorAll(".falas li")], passos = [...sec.querySelectorAll(".pas")];
  const abre = $(".abre"), final = $(".final"), carta = $(".carta"), escrito = carta.firstChild;
  const pintarMapa = mapa($(".mapa canvas"), redesenhar);

  return (p) => {
    const vivo = anima(), W = cx3d.clientWidth, H = cx3d.clientHeight, estreito = W <= 960;
    const u = !vivo ? Math.min(W / 900, H / 760) : estreito ? Math.min(W / 1240, H / 1750) * 1.28 : Math.min(W / 1440, H / 900);
    const aberto = suave(trecho(p, 0.155, 0.25)) * (1 - suave(trecho(p, 0.79, 0.85))) + suave(trecho(p, 0.915, 0.97));
    const vao = mix(26, VAO, aberto), z = (n) => -n * vao;
    const chaves = estreito ? ESTREITO : LARGO;
    const cam = camera(vivo ? chaves : [{ ...ABERTO, p: 0, o: [0, 0] }, { ...ABERTO, p: 1, o: [0, 0] }], p, { vao, W, H, u, cheio: Math.max(W / 1088, H / 680) });
    // As placas de cima saem da frente para a câmera ver a que está trabalhando
    const desce = 1 - suave(trecho(p, 0.79, 0.86));
    const sobe = { conversa: (suave(trecho(p, 0.17, 0.25)) * 260 + suave(trecho(p, 0.32, 0.39)) * 1500) * desce, mcp: (suave(trecho(p, 0.31, 0.385)) * 900 + suave(trecho(p, 0.46, 0.54)) * 1100) * desce, motor: suave(trecho(p, 0.465, 0.535)) * 2600 * desce, mapa: 0 };
    for (const n in placas) { const alt = z(NIVEL[n]) + sobe[n]; placas[n].style.transform = `${cam} translateZ(${alt.toFixed(1)}px)`; por(placas[n], "visibility", alt > 1250 ? "hidden" : "visible"); }
    por(sec, "--ab", mix(0.12, 1, aberto).toFixed(3));

    // O endereço desce de placa em placa
    const d1 = suave(trecho(p, 0.185, 0.27)), d2 = suave(trecho(p, 0.33, 0.385)), anda = trecho(p, 0.385, 0.455), d3 = suave(trecho(p, 0.465, 0.53));
    let x = mix(-20, 0, d1), y = mix(-190, 135, d1), alt = mix(6, z(1) + 135, d1);
    x = mix(x, -389, d2); y = mix(y, 95, d2); alt = mix(alt, z(2) + 125, d2); x = mix(x, 389, suave(anda)); x = mix(x, 0, d3); y = mix(y, 0, d3); alt = mix(alt, z(3) + 10, d3);
    carta.style.transform = `${cam} translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${alt.toFixed(1)}px)`;
    carta.style.zIndex = alt > z(0) + sobe.conversa - 2 ? 5 : alt > z(1) + sobe.mcp ? 4 : alt > z(2) + sobe.motor ? 3 : 2;
    carta.style.opacity = trecho(p, 0.165, 0.185) * (1 - trecho(p, 0.525, 0.545));
    const texto = anda < 0.4 ? "Av. T-63, 1200" : "t-63 | 1200"; if (escrito.textContent !== texto) escrito.textContent = texto;
    por(sec, "--usa", suave(trecho(p, 0.25, 0.275)).toFixed(3));
    passos.forEach((el, i) => por(el, "--l", suave(trecho(anda, i * 0.27, i * 0.27 + 0.16)).toFixed(3)));
    por(sec, "--resp", trecho(p, 0.8, 0.83).toFixed(2));

    // Depois da resposta, com o mapa escondido, ele volta à cidade inteira para a vista final
    const volta = p < 0.86 ? 1 : 0;
    pintarMapa(trecho(p, 0.59, 0.72) * volta, trecho(p, 0.72, 0.77) * volta, estreito);

    mostrar(abre, 1 - trecho(p, 0.02, 0.05), -1);
    falas.forEach((f, j) => mostrar(f, janela(p, JANELAS[j]), p > JANELAS[j][2] ? -1 : 1));
    mostrar(final, trecho(p, 0.945, 0.975));
    const et = trecho(p, 0.965, 0.99); por(sec, "--et", et.toFixed(2));
    if (et > 0) { const R = palco.getBoundingClientRect(); etiquetas.forEach((l) => { const r = placas[l.dataset.l].getBoundingClientRect(); l.style.transform = `translate(${Math.min(r.right - R.left + 6, W - 128).toFixed(1)}px, ${(r.top - R.top + r.height * 0.42).toFixed(1)}px)`; }); }
  };
}
