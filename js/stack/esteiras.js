// Esteiras da stack: andam sozinhas, aceleram com a rolagem e podem ser arrastadas e lançadas.
import { simbolo } from "./simbolos.js";
import { limita } from "../nucleo/numeros.js";

const NOMES = {
  loc: ["Locadora", "locadora"],
  can: ["Candeia", "candeia"],
  bra: ["Brasil em pontos", "brasil"],
  sim: ["Simulador", "simulador"],
  nex: ["NEXO", "nexo"],
  ben: ["Benigno", "benigno"],
};
const junta = (l) => (l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} e ${l.at(-1)}`);

export function esteiras(sec, parado) {
  const onde = sec.querySelector(".onde"),
    para = sec.querySelector(".para");
  let escolhido = null,
    visivel = false,
    quadro = 0,
    antes = 0,
    roda = 0,
    y = scrollY;
  const lista = [...sec.querySelectorAll(".esteira")].map((el, i) => {
    const ul = el.querySelector("ul"),
      trilho = document.createElement("div");
    trilho.className = "trilho";
    ul.before(trilho);
    ul.querySelectorAll("li").forEach((li) => {
      li.dataset.n = li.textContent;
      li.innerHTML = `<button type="button" aria-pressed="false">${simbolo(li.dataset.i)}${li.textContent}</button>`;
    });
    trilho.append(ul);
    for (let c = 0; c < 2; c++) {
      const k = ul.cloneNode(true);
      k.className = "copia";
      k.setAttribute("aria-hidden", "true");
      k.querySelectorAll("button").forEach((b) => {
        b.tabIndex = -1;
      });
      trilho.append(k);
    }
    const e = { el, ul, trilho, x: 0, larg: 1, dir: i % 2 ? 1 : -1, v: 0, pega: null, sobre: false };
    el.addEventListener("pointerenter", (ev) => {
      if (ev.pointerType === "mouse") e.sobre = true;
    });
    el.addEventListener("pointerleave", () => {
      e.sobre = false;
    });
    trilho.addEventListener("pointerdown", (ev) => {
      if (!sec.classList.contains("lista") && ev.button === 0)
        e.pega = { x: ev.clientX, x0: ev.clientX, t: performance.now(), id: ev.pointerId, moveu: false };
    });
    trilho.addEventListener("pointermove", (ev) => {
      const g = e.pega;
      if (!g || g.id !== ev.pointerId) return;
      if (!g.moveu && Math.abs(ev.clientX - g.x0) > 6) {
        g.moveu = true;
        trilho.setPointerCapture(g.id);
      }
      if (!g.moveu) return;
      const t = performance.now(),
        d = ev.clientX - g.x;
      e.x += d;
      e.v = (d / Math.max(8, t - g.t)) * 1000;
      g.x = ev.clientX;
      g.t = t;
      por(e);
    });
    const solta = () => {
      if (e.pega?.moveu) {
        e.arrastou = true;
        setTimeout(() => {
          e.arrastou = false;
        }, 0);
      }
      e.pega = null;
      acorda();
    };
    trilho.addEventListener("pointerup", solta);
    trilho.addEventListener("pointercancel", solta);
    return e;
  });
  const medir = () =>
    lista.forEach((e) => {
      e.larg = e.ul.getBoundingClientRect().width || 1;
      por(e);
    });
  function por(e) {
    e.x = ((e.x % e.larg) - e.larg) % e.larg;
    e.trilho.style.transform = `translate3d(${e.x.toFixed(2)}px,0,0)`;
  }
  function passo(t) {
    quadro = 0;
    const dt = Math.min(0.05, (t - antes) / 1000 || 0.016);
    antes = t;
    roda += (0 - roda) * (1 - Math.exp(-dt / 0.35));
    for (const e of lista) {
      if (e.pega) continue;
      const parada =
        e.sobre ||
        escolhido ||
        (e.el.contains(document.activeElement) && document.activeElement.matches(":focus-visible"));
      const alvo = parada ? 0 : e.dir * (56 + Math.abs(roda) * 0.55);
      e.v += (alvo - e.v) * (1 - Math.exp(-dt / 0.45));
      e.x += e.v * dt;
      por(e);
    }
    acorda();
  }
  function acorda() {
    if (!quadro && visivel && !sec.classList.contains("lista")) quadro = requestAnimationFrame(passo);
  }
  addEventListener(
    "scroll",
    () => {
      roda = limita(roda + (scrollY - y) * 4, -2600, 2600);
      y = scrollY;
    },
    { passive: true },
  );
  new IntersectionObserver(
    ([e]) => {
      visivel = e.isIntersecting;
      antes = performance.now();
      acorda();
    },
    { rootMargin: "10% 0px" },
  ).observe(sec);
  new ResizeObserver(medir).observe(lista[0].ul);
  document.fonts?.ready.then(medir);

  function modoLista(on) {
    sec.classList.toggle("lista", on);
    para.setAttribute("aria-pressed", String(on));
    para.textContent = on ? "Voltar às faixas" : "Parar e ver a lista";
    antes = performance.now();
    if (!on) {
      medir();
      acorda();
    }
  }
  para.hidden = false;
  para.addEventListener("click", () => modoLista(!sec.classList.contains("lista")));
  if (parado) modoLista(true);

  sec.addEventListener("click", (ev) => {
    const li = ev.target.closest(".esteira li");
    if (!li || lista.some((e) => e.arrastou)) return;
    const n = li.dataset.n;
    escolhido = escolhido === n ? null : n;
    sec.classList.toggle("escolhendo", !!escolhido);
    sec.querySelectorAll(".esteira li").forEach((x) => {
      const on = x.dataset.n === escolhido;
      x.classList.toggle("eu", on);
      x.firstChild.setAttribute("aria-pressed", String(on));
    });
    onde.innerHTML = escolhido
      ? li.dataset.x
        ? `${n}: ${li.dataset.x}.`
        : `${n} está em ${junta(li.dataset.p.split(" ").map((k) => `<a href="#${NOMES[k][1]}">${NOMES[k][0]}</a>`))}.`
      : "";
    acorda();
  });
}
