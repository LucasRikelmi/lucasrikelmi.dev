// Seção atual no menu e atalho para o próximo projeto
import { CENAS } from "../cenas/roteiro.js";
import { filme, pixelsPorPasso } from "./rolagem.js";

function iniciaAtalho() {
  const p = document.querySelector(".prox"),
    nm = ["Candeia", "Locadora", "Simulador", "Benigno", "NEXO", "Brasil em pontos", "Stack"];
  let u = -1;
  const f = () => {
    const G = -filme.getBoundingClientRect().top / pixelsPorPasso();
    let i = 0;
    CENAS.forEach((c, k) => {
      if (G >= c.i - 0.05) i = k;
    });
    if (i === u) return;
    u = i;
    p.querySelector("span").textContent = nm[i];
    p.classList.toggle("topo", i == 0);
    p.href = i == 6 ? "#stack" : "#" + CENAS[i + 1].id;
  };
  addEventListener("scroll", f, {
    passive: true,
  });
  f();
}

function marcaSecaoAtual() {
  const secs = ["stack", "curriculo", "contato"].map((a, i) => [
      document.getElementById(a),
      `var(--b${i + 1})`,
      `var(--t${i + 1})`,
    ]),
    cima = document.querySelector(".cima");
  const abas = [...cima.querySelectorAll("nav a")].map((a) => [a, document.getElementById(a.hash.slice(1))]);
  let ult = "";
  addEventListener(
    "scroll",
    () => {
      let at = null;
      for (const x of abas) if (x[1].getBoundingClientRect().top < innerHeight * 0.4) at = x[0];
      abas.forEach(([a]) =>
        a === at ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"),
      );
      let e = null;
      for (const s of secs) if (s[0].getBoundingClientRect().top < 40) e = s;
      const k = e ? e[1] : "";
      if (k !== ult) {
        ult = k;
        cima.style.background = k;
        cima.style.color = e ? e[2] : "";
      }
    },
    {
      passive: true,
    },
  );
}

export function iniciaMenu() {
  iniciaAtalho();
  marcaSecaoAtual();
  dispatchEvent(new Event("scroll"));
}
