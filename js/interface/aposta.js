// Aposta entre CPU e DMA
import { CENAS } from "../cenas/roteiro.js";
import { defineAposta } from "../cenas/simulador.js";
import {
  definePrecisaPintar,
  falaAtiva,
  falas,
  filme,
  pedeQuadro,
  pixelsPorPasso,
  repinta,
} from "./rolagem.js";
import { FOTOS } from "../nucleo/desenho.js";
import { semMovimento } from "../nucleo/palco.js";

export function escolheAposta(n) {
  defineAposta(n);
  document.querySelectorAll("[data-ap]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.ap == n));
  document.getElementById("apres").textContent =
    n == "dma" ? "Você apostou no DMA e acertou." : "Você apostou na CPU, e ela chegou 2.518 ciclos depois.";
  definePrecisaPintar(true);
  pedeQuadro();
}

export function iniciaAposta() {
  document
    .querySelectorAll("[data-ap]")
    .forEach((b) => b.addEventListener("click", () => escolheAposta(b.dataset.ap)));
  [
    ["a", "tl1"],
    ["b", "tl2"],
    ["c", "tl3"],
  ].forEach(([k, i]) => {
    FOTOS[k] = document.getElementById(i);
    FOTOS[k].decode?.().then(
      () => repinta(),
      () => {},
    );
  });
  falas.forEach((f) =>
    f.addEventListener("focusin", () => {
      if (f !== falaAtiva && !semMovimento) {
        const c = CENAS.find((c) => c.id == f.dataset.c);
        scrollTo(0, filme.offsetTop + (c.i + (+f.dataset.de || 0) + 0.1) * pixelsPorPasso());
      }
    }),
  );
}
