// Temas claro, escuro, do sistema e luz de candeia
import { defineFolhaCache } from "../cenas/mapa.js";
import { desenhaPostal } from "../contato/postal.js";
import { treme } from "./ponteiro.js";
import { defineCorAnterior, raizDoSite, repinta } from "./rolagem.js";
import { CACHE } from "../nucleo/desenho.js";
import { defineTema, semMovimento, tema } from "../nucleo/palco.js";

const icone = (d) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;

const MODOS = [
  [
    "system",
    "Tema do sistema",
    icone('<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>'),
  ],
  [
    "light",
    "Tema claro",
    icone(
      '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    ),
  ],
  ["dark", "Tema escuro", icone('<path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z"/>')],
  [
    "candeia",
    "Luz de candeia",
    icone(
      '<path d="M16.5 2.5c-2.6 2.8-2.9 5-1.4 6.6.9.9 2.4.8 3.1-.3.9-1.500.1-3.700-1.700-6.300z"/><path d="M2.500 13.500c1 4 4 5.500 7.500 5.500 4.500 0 8-2.500 10.500-6.500-2.500 1.300-4.500 1.500-6.500 1.300-2.500-.300-8-.500-11.500-.300zM6.500 21.500h7"/>',
    ),
  ],
];

// a escolha acompanha quem vai para o Candeia ou para o mapa do Censo. O mapa não tem a luz de candeia e
// a recebe como escuro, por isso ela vai num cookie à parte
const DOMINIO = /(^|\.)lucasrikelmi\.dev$/;

const temaDoSistema = matchMedia("(prefers-color-scheme:dark)");

export let modo = "system";

const seletor = document.querySelector(".tema");

export function aplicaTema(m, grava) {
  modo = m;
  defineTema(m == "system" ? (temaDoSistema.matches ? "dark" : "light") : m);
  raizDoSite.dataset.t = tema;
  document.querySelector("link[rel=icon]").href =
    `imagens/icone${{ dark: "-escuro", candeia: "-candeia" }[tema] || ""}.svg`;
  if (grava)
    try {
      localStorage.setItem("tema", m);
    } catch {}
  if (grava && DOMINIO.test(location.hostname))
    for (const [nome, valor, vale] of [
      ["tema", m == "candeia" ? "dark" : m, 31536000],
      ["candeia", 1, m == "candeia" ? 31536000 : 0],
    ])
      document.cookie = `${nome}=${valor}; Path=/; Max-Age=${vale}; SameSite=Lax; Secure; Domain=lucasrikelmi.dev`;
  seletor.querySelectorAll("button").forEach((b) => {
    const s = b.dataset.m == m;
    if (s)
      seletor.style.setProperty(
        "--n",
        MODOS.findIndex((x) => x[0] == m),
      );
    b.setAttribute("aria-checked", s);
    b.tabIndex = s ? 0 : -1;
  });
  defineFolhaCache(null);
  CACHE.clear();
  defineCorAnterior("");
  repinta();
  desenhaPostal();
  if (tema == "candeia" && !semMovimento) treme();
}

function iniciaBotaoDeTema() {
  const b = document.querySelector(".temab"),
    s = document.querySelector(".tema"),
    pinta = () => {
      b.innerHTML = MODOS.find((m) => m[0] == modo)[2];
    };
  pinta();
  const abre = (v) => {
    s.classList.toggle("aberto", v);
    b.setAttribute("aria-expanded", v);
  };
  b.addEventListener("click", (e) => {
    e.stopPropagation();
    const v = !s.classList.contains("aberto");
    abre(v);
    if (v) s.querySelector("[aria-checked=true]").focus();
  });
  document.addEventListener("click", () => {
    abre(false);
    setTimeout(pinta);
  });
  s.addEventListener("keydown", (e) => {
    if (e.key == "Escape") {
      abre(false);
      b.focus();
    }
    setTimeout(pinta);
  });
}

export function iniciaTema() {
  try {
    modo = localStorage.getItem("tema") || "system";
  } catch {}
  const cookie = document.cookie.match(/(?:^|; )tema=(light|dark|system)/)?.[1];
  if (cookie) modo = cookie == "dark" && /(?:^|; )candeia=1/.test(document.cookie) ? "candeia" : cookie;
  if (!MODOS.some((m) => m[0] == modo)) modo = "system";
  seletor.innerHTML =
    '<i class="elipse"></i>' +
    MODOS.map(
      ([m, r, i]) =>
        `<button type="button" role="radio" data-m="${m}" aria-label="${r}" title="${r}">${i}</button>`,
    ).join("");
  seletor.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const f = () => aplicaTema(b.dataset.m, true);
    document.startViewTransition && !semMovimento ? document.startViewTransition(f) : f();
  });
  seletor.addEventListener("keydown", (e) => {
    const d = {
      ArrowRight: 1,
      ArrowDown: 1,
      ArrowLeft: -1,
      ArrowUp: -1,
    }[e.key];
    if (!d) return;
    e.preventDefault();
    const b = [...seletor.querySelectorAll("button")],
      i = (b.findIndex((x) => x.dataset.m == modo) + d + 4) % 4;
    aplicaTema(b[i].dataset.m, true);
    b[i].focus();
  });
  temaDoSistema.addEventListener("change", () => modo == "system" && aplicaTema("system"));
  aplicaTema(modo);
  iniciaBotaoDeTema();
}
