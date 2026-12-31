// Liga a rolagem ao desenho e escolhe o texto de cada instante
import { defineFolhaCache, medeMapa } from "../cenas/mapa.js";
import {
  CENAS,
  TOTAL,
  TRANSICAO,
  chama,
  claroDe,
  corMesa,
  mesaDe,
  pintar,
  quadroParado,
  queda,
} from "../cenas/roteiro.js";
import { inclinacao, reage } from "./ponteiro.js";
import { limita } from "../nucleo/numeros.js";
import {
  altura,
  ctx,
  defineCtx,
  definePalco,
  densidade,
  estreito,
  largura,
  semMovimento,
  tema,
} from "../nucleo/palco.js";

export const raizDoSite = document.documentElement;

export const filme = document.getElementById("filme");

export const tela = filme.querySelector(".tela");

export const lona = tela.querySelector("canvas");

export const falas = [...filme.querySelectorAll("article")];

let alturaDaJanela = innerHeight;

// quanto se rola para avançar uma unidade do roteiro: com 0.6 as cenas saltavam, com 0.88 cansava
export const pixelsPorPasso = () => alturaDaJanela * (estreito ? 0.68 : 0.72);

// O desenho persegue a rolagem com uma mola sem balanço, que parte e chega devagar. A roda do mouse e o
// teclado andam aos degraus e pedem mais suavidade; dedo e touchpad já são contínuos e pedem resposta
const ATRASO = { continuo: 110, degraus: 270 };

let atraso = ATRASO.continuo;

let velocidade = 0;

function persegue(alvo, dt) {
  const w = 2 / atraso,
    x = w * dt,
    resta = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x),
    // quem rola devagar vê a cena inteira; quanto mais longe a pessoa já está, mais rápido o desenho alcança
    teto = ((3.2 + 2.4 * Math.abs(alvo - posicao)) / 1000) * atraso,
    d = limita(posicao - alvo, -teto, teto),
    perto = posicao - d,
    empurra = (velocidade + w * d) * dt;
  velocidade = (velocidade - w * empurra) * resta;
  const n = perto + (d + empurra) * resta;
  if (alvo > posicao == n > alvo) {
    velocidade = 0;
    return alvo;
  }
  return n;
}

function tamanho() {
  alturaDaJanela = innerHeight;
  definePalco(tela.clientWidth, tela.clientHeight, innerWidth < 900 || innerHeight > innerWidth, 3);
  lona.width = Math.round(largura * densidade);
  lona.height = Math.round(altura * densidade);
  if (!semMovimento) {
    filme.style.height = TOTAL * pixelsPorPasso() + innerHeight + "px";
    CENAS.forEach((c) => {
      c.a.style.top = (c.i + (c.id == "topo" ? 0 : 0.02)) * pixelsPorPasso() + "px";
    });
  }
  precisaPintar = true;
  pedeQuadro();
}

let posicao = null;

let precisaPintar = true;

let quadroPedido = 0;

let instanteAnterior = 0;

export let falaAtiva = null;

let corAnterior = "";

export let repinta = () => {
  precisaPintar = true;
  pedeQuadro();
};

const falaNaPosicao = (G) => {
  let r = falas[0];
  for (const f of falas) {
    const c = CENAS.find((c) => c.id == f.dataset.c),
      de = c.i + (+f.dataset.de || -TRANSICAO * 0.42);
    if (G >= (c.id == "topo" ? -1 : de)) r = f;
  }
  return r;
};

function avanca(t) {
  quadroPedido = 0;
  const dt = Math.min(50, t - instanteAnterior || 16);
  instanteAnterior = t;
  const vivo = reage(dt);
  if (vivo) precisaPintar = true;
  const y = limita(-filme.getBoundingClientRect().top / pixelsPorPasso(), 0, TOTAL);
  let d = y;
  if (posicao === null || Math.abs(y - posicao) > 6) velocidade = 0;
  else if (y !== posicao) d = persegue(y, dt);
  const fim = Math.abs(y - d) < 0.0004;
  if (fim) velocidade = 0;
  const n = fim ? y : d;
  if ((n !== posicao || precisaPintar) && -filme.getBoundingClientRect().bottom < 200) {
    posicao = n;
    precisaPintar = false;
    pintar(posicao);
    const f = falaNaPosicao(posicao),
      cm = corMesa(posicao);
    lona.style.transform =
      queda > 0.002 ? `rotateX(${(queda * 40).toFixed(2)}deg) scale(${(1 + queda * 0.8).toFixed(4)})` : "";
    if (f !== falaAtiva) {
      falas.forEach((a) => {
        a.classList.toggle("foi", falas.indexOf(a) < falas.indexOf(f));
        a.classList.toggle("on", a === f);
      });
      falaAtiva = f;
    }
    if (inclinacao) lona.style.transform += inclinacao;
    const ch = cm.mesa + cm.claro + tema;
    if (ch !== corAnterior) {
      let k = cm.mesa;
      raizDoSite.style.setProperty("--mesa", k);
      raizDoSite.style.setProperty(
        "--letra",
        tema == "candeia" ? "#ffe6b8" : cm.claro ? "#1d1533" : "#fdfcff",
      );
      falas.forEach((x) => x.classList.toggle("claro", !!cm.claro));
      corAnterior = ch;
    }
  }
  if (!fim || vivo) pedeQuadro();
}

export function pedeQuadro() {
  if (!quadroPedido) {
    if (performance.now() - instanteAnterior > 60) instanteAnterior = performance.now();
    quadroPedido = requestAnimationFrame(avanca);
  }
}

export function definePosicao(valor) {
  posicao = valor;
}

export function definePrecisaPintar(valor) {
  precisaPintar = valor;
}

export function defineCorAnterior(valor) {
  corAnterior = valor;
}

export function iniciaRolagem() {
  defineCtx(lona.getContext("2d"));
  CENAS.forEach((c) => {
    const a = document.createElement("span");
    a.id = c.id;
    a.className = "marco";
    c.a = a;
    filme.prepend(a);
  });
  if (semMovimento) {
    raizDoSite.classList.add("parado");
    const faz = () =>
      falas.forEach((f) => {
        const ci = CENAS.findIndex((c) => c.id == f.dataset.c);
        f.style.background = mesaDe(ci);
        f.style.setProperty("--mesa", mesaDe(ci));
        f.style.setProperty("--letra", claroDe(ci) ? "#1d1533" : tema == "candeia" ? "#ffe6b8" : "#fdfcff");
        f.style.color = claroDe(ci) ? "#1d1533" : tema == "candeia" ? "#ffe6b8" : "";
        f.classList.toggle("claro", claroDe(ci));
        let k = f.querySelector("canvas");
        if (!k) {
          k = document.createElement("canvas");
          k.setAttribute("aria-hidden", "true");
          f.prepend(k);
        }
        definePalco(
          f.clientWidth - 2 * parseFloat(getComputedStyle(f).paddingLeft),
          420,
          innerWidth < 900,
          2,
        );
        k.width = largura * densidade;
        k.height = altura * densidade;
        defineCtx(k.getContext("2d"));
        ctx.setTransform(densidade, 0, 0, densidade, 0, 0);
        medeMapa();
        quadroParado(ci, +f.dataset.q);
        if (tema == "candeia") chama(ci == 6 ? 1 : 0);
      });
    document.fonts.ready.then(faz);
    repinta = faz;
    addEventListener("resize", faz);
  } else {
    addEventListener("scroll", pedeQuadro, {
      passive: true,
    });
    addEventListener(
      "wheel",
      (e) => {
        atraso = e.deltaMode || Math.abs(e.deltaY) >= 50 ? ATRASO.degraus : ATRASO.continuo;
      },
      { passive: true },
    );
    addEventListener("keydown", () => (atraso = ATRASO.degraus));
    addEventListener("touchstart", () => (atraso = ATRASO.continuo), { passive: true });
    let lw = 0;
    addEventListener("resize", () => {
      if (innerWidth !== lw || innerWidth > 899) {
        lw = innerWidth;
        tamanho();
      }
    });
    lw = innerWidth;
    tamanho();
    document.fonts.ready.then(() => {
      defineFolhaCache(null);
      precisaPintar = true;
      pedeQuadro();
    });
  }
}
