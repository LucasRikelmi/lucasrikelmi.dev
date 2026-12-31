// Monta a mensagem e só abre o WhatsApp ou o e-mail depois que o postal se fecha

import { NOMES_CIDADES, SIGLAS } from "./cidades.js";
import { cartao, defineFecho, desenhaPostal, fecho, origem, porId } from "./postal.js";

import { viaja } from "../interface/viagem.js";
import { valoresMunicipios } from "../nucleo/dados.js";

import { limita, mistura } from "../nucleo/numeros.js";
import { semMovimento } from "../nucleo/palco.js";

export function atualizaLinks() {
  const as = document.querySelector("input[name=as]:checked").value,
    m = porId("msg").value.trim(),
    t = `Olá, Lucas! Vi seu portfólio e escrevo sobre ${as}.${origem >= 0 ? ` Falo de ${NOMES_CIDADES[origem]} (${SIGLAS[valoresMunicipios[origem * 2]]}).` : ""}${m ? "\n\n" + m : ""}`;
  DESTINOS.zap = "https://wa.me/5562982420630?text=" + encodeURIComponent(t);
  DESTINOS.mail =
    "mailto:lucas@lucasrikelmi.dev?subject=" +
    encodeURIComponent("Postal do portfólio: " + as) +
    "&body=" +
    encodeURIComponent(t);
}

// enviar: o postal se fecha e só então o link abre. Com ele fechado, o segundo toque abre direto
let quadroDoFecho = 0;

const aviso = porId("aviso");

function animaFecho(ate, ms, fim) {
  cancelAnimationFrame(quadroDoFecho);
  const de = fecho,
    t0 = performance.now();
  const f = (t) => {
    const k = limita((t - t0) / ms);
    defineFecho(mistura(de, ate, k));
    desenhaPostal();
    if (k < 1) quadroDoFecho = requestAnimationFrame(f);
    else fim?.();
  };
  quadroDoFecho = requestAnimationFrame(f);
}

export function reabre() {
  if (!fecho || enviando) return;
  aviso.textContent = "";
  animaFecho(0, 450);
}

// são botões, não links: assim nada abre antes de o lacre ser batido
const DESTINOS = {
  zap: "",
  mail: "",
};

let enviando = false;

function abreLink(k) {
  aviso.replaceChildren("Postal lacrado. Se nada abriu, ");
  const a = document.createElement("a");
  a.href = DESTINOS[k];
  a.textContent = k == "zap" ? "abra o WhatsApp por aqui" : "abra o e-mail por aqui";
  aviso.append(a, ". Para mudar o recado, toque no cartão.");
  if (k == "mail") return a.click();
  a.target = "_blank";
  a.rel = "noopener";
  // outra guia, para o portfólio continuar aberto. Se o navegador barrar a guia, segue nesta mesma
  const guia = open(DESTINOS[k], "_blank");
  if (guia) guia.opener = null;
  else location.href = DESTINOS[k];
}

export function iniciaEnvio() {
  cartao.addEventListener("click", reabre);
  ["zap", "mail"].forEach((k) =>
    porId(k).addEventListener("click", () => {
      if (enviando) return;
      if (semMovimento || fecho == 1) return abreLink(k);
      enviando = true;
      const r = cartao.getBoundingClientRect(),
        topo_ = document.querySelector(".cima").offsetHeight,
        fora = r.top < topo_ || r.top + r.height * 0.62 > innerHeight;
      if (fora) viaja(scrollY + r.top - topo_ - 14);
      setTimeout(
        () =>
          animaFecho(1, 1500, () =>
            setTimeout(() => {
              enviando = false;
              if (fecho == 1) abreLink(k);
            }, 600),
          ),
        fora ? 850 : 0,
      );
    }),
  );
  atualizaLinks();
}
