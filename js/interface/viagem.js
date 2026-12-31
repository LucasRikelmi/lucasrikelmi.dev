// Rolagem suave até uma seção. Em trechos longos, o meio do caminho é pulado
import { CENAS } from "../cenas/roteiro.js";
import { definePosicao, falas, filme, lona, pixelsPorPasso } from "./rolagem.js";
import { limita, suave, trecho } from "../nucleo/numeros.js";
import { semMovimento } from "../nucleo/palco.js";

let viagem = 0;

const interrompe = () => {
  cancelAnimationFrame(viagem);
  viagem = 0;
  lona.style.opacity = "";
};

export function viaja(y1, fimF) {
  y1 = Math.max(0, Math.min(y1, document.documentElement.scrollHeight - innerHeight));
  interrompe();
  if (semMovimento) {
    scrollTo(0, y1);
    fimF?.();
    return;
  }
  const y0 = scrollY,
    d = y1 - y0,
    s = Math.sign(d),
    p = innerHeight * 0.75,
    curto = Math.abs(d) < innerHeight * 2.6,
    t0 = performance.now();
  let pulou = false;
  const f = (t) => {
    const u = t - t0;
    if (curto) {
      const k = limita(u / 900);
      scrollTo(0, y0 + d * suave(k));
      if (k < 1) viagem = requestAnimationFrame(f);
      else {
        viagem = 0;
        fimF?.();
      }
      return;
    }
    if (u < 420) {
      const k = u / 420;
      scrollTo(0, y0 + s * p * k * k);
      lona.style.opacity = 1 - trecho(k, 0.55, 1);
    } else {
      const k = limita((u - 420) / 950);
      if (!pulou) {
        pulou = true;
        definePosicao(null);
      }
      scrollTo(0, y1 - s * p * Math.pow(1 - k, 3));
      lona.style.opacity = trecho(k, 0, 0.3);
      if (k >= 1) {
        viagem = 0;
        lona.style.opacity = "";
        fimF?.();
        return;
      }
    }
    viagem = requestAnimationFrame(f);
  };
  viagem = requestAnimationFrame(f);
}

// o bloco inteiro no meio do espaço livre abaixo do menu. Se não couber, começa logo depois do menu
const MIOLO = { stack: [".scab", ".onde"], contato: [".cx", ".cx"] };

function alturaCentrada(el) {
  const menu = document.querySelector(".cima").offsetHeight,
    [de, ate] = (MIOLO[el.id] || ["#" + el.id, "#" + el.id]).map((x) =>
      document.querySelector(x).getBoundingClientRect(),
    ),
    top = de.top,
    bottom = ate.bottom,
    folga = Math.max(innerWidth < 900 ? 22 : 16, (innerHeight - menu - (bottom - top)) / 2),
    secao = el.closest("section").getBoundingClientRect().top;
  // a seção anterior nunca aparece por baixo do menu
  return scrollY + Math.max(top - menu - folga, secao);
}

export function vaiPara(id) {
  const c = CENAS.find((c) => c.id == id),
    el = document.getElementById(id);
  if (!el) return;
  if (!c && el.closest("section")) return viaja(alturaCentrada(el));
  viaja(
    c && !semMovimento
      ? filme.offsetTop + (c.i + (id == "topo" ? 0 : id == "candeia" ? 0.32 : 0.12)) * pixelsPorPasso()
      : (c ? falas.find((f) => f.dataset.c == c.id) : el).getBoundingClientRect().top + scrollY,
  );
}

// endereços da versão antiga que ainda circulam em links
const ANTIGOS = { projetos: "topo", laboratorio: "brasil", sobre: "experiencia" };

export function iniciaViagem() {
  const antigo = ANTIGOS[location.hash.slice(1)];
  if (antigo) requestAnimationFrame(() => vaiPara(antigo));
  ["wheel", "touchstart", "keydown"].forEach((n) =>
    addEventListener(n, () => viagem && interrompe(), {
      passive: true,
    }),
  );
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.ctrlKey || e.metaKey) return;
    const id = a.getAttribute("href").slice(1);
    if (!document.getElementById(id)) return;
    e.preventDefault();
    vaiPara(id);
    if (a.classList.contains("pula")) {
      const el = document.getElementById(id);
      el.tabIndex = -1;
      el.focus({
        preventScroll: true,
      });
    }
  });
}
