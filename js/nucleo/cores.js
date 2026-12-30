// Paleta do desenho e a cor da mesa de cada projeto, por tema
import { mistura } from "./numeros.js";
import { tema } from "./palco.js";

export const TINTAS = {
  tinta: "#1d1533",
  tinta2: "#544a6e",
  papel: "#fdfcff",
  papel2: "#ece6fb",
  lil: "#b7a0f2",
  roxo: "#6436cc",
  sol: "#ffc02e",
  noite: "#130d22",
  lin: "#d3caea",
  mata: "#1f6b52",
};

// mesas por tema: topo, candeia, locadora, simulador, benigno, nexo, brasil
export const MESAS = {
  dark: ["#17122a", "#2b1d4e", "#0f2f5c", "#15362f", "#74330f", "#3a2470", "#0f0a1b"],
  light: ["#f3effa", "#fbe7b4", "#b5d6f7", "#c9e8d3", "#ffc9a3", "#c3adf6", "#0f0a1b"],
  candeia: ["#2a1a0c", "#3a2411", "#5c3716", "#33240f", "#4a2c12", "#33200e", "#120a04"],
};

// tinta de destaque de cada projeto; na luz de candeia fica a violeta, que a chama escurece
const TINTA_DO_PROJETO = {
  locadora: "#1a62c6",
  benigno: "#a8500c",
};

export const comTinta = (k, fn) => {
  const a = TINTAS.roxo;
  if (tema != "candeia" && TINTA_DO_PROJETO[k]) TINTAS.roxo = TINTA_DO_PROJETO[k];
  const r = fn();
  TINTAS.roxo = a;
  return r;
};

const canais = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));

export const misturaCor = (a, b, t) => {
  const x = canais(a),
    y = canais(b);
  return `rgb(${x.map((v, i) => Math.round(mistura(v, y[i], t)))})`;
};

export const corDaSombra = () => (tema == "light" ? "rgba(40,20,90,.2)" : "rgba(8,4,20,.36)");
