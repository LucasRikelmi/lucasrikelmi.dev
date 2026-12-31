// A cor caminha entre os botões até o assunto escolhido
import { limita, mistura, suave } from "../nucleo/numeros.js";
import { semMovimento } from "../nucleo/palco.js";

const opcoes = document.querySelector(".ops");

const realce = opcoes.appendChild(document.createElement("i"));

const rotulos = [...opcoes.querySelectorAll("label")];

let posicaoRealce = 0;

let quadroDoRealce = 0;

function pintaRealce() {
  const a = Math.floor(posicaoRealce),
    b = Math.min(rotulos.length - 1, a + 1),
    f = suave(posicaoRealce - a),
    k = (c) => mistura(rotulos[a][c], rotulos[b][c], f);
  realce.style.cssText = `width:${k("offsetWidth")}px;height:${k("offsetHeight")}px;transform:translate(${k("offsetLeft")}px,${k("offsetTop")}px)`;
  realce.firstChild.style.transform = `translate(${-k("offsetLeft")}px,${-k("offsetTop")}px)`;
}

const textoDoRealce = realce.appendChild(document.createElement("div"));

function copiaRotulos() {
  textoDoRealce.replaceChildren(
    ...rotulos.map((l) => {
      const c = document.createElement("b");
      c.textContent = l.textContent;
      c.style.cssText = `left:${l.offsetLeft}px;top:${l.offsetTop}px`;
      return c;
    }),
  );
  pintaRealce();
}

export function caminha() {
  const al = rotulos.findIndex((l) => l.firstElementChild.checked),
    de = posicaoRealce,
    t0 = performance.now(),
    D_ = 170 + 150 * Math.abs(al - de);
  cancelAnimationFrame(quadroDoRealce);
  if (semMovimento || de == al) {
    posicaoRealce = al;
    return pintaRealce();
  }
  const f = (t) => {
    const k = limita((t - t0) / D_);
    posicaoRealce = k < 1 ? mistura(de, al, k) : al;
    pintaRealce();
    if (k < 1) quadroDoRealce = requestAnimationFrame(f);
  };
  quadroDoRealce = requestAnimationFrame(f);
}

export function iniciaAssunto() {
  realce.className = "anda";
  realce.setAttribute("aria-hidden", "true");
  new ResizeObserver(copiaRotulos).observe(opcoes);
  document.fonts.ready.then(copiaRotulos);
}
