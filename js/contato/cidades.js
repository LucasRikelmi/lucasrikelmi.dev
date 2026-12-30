// Busca de cidade no formulário e distância até Aparecida de Goiânia
import { caminha } from "./assunto.js";
import { atualizaLinks, reabre } from "./envio.js";
import { animaPostal, defineOrigem, desenhaPostal, origem, porId } from "./postal.js";
import { GEOMETRIA } from "../dados/geometria.js";
import { pontosMunicipios, valoresMunicipios } from "../nucleo/dados.js";
import { PI } from "../nucleo/numeros.js";

export const NOMES_CIDADES = GEOMETRIA.nomesDosMunicipios.split("|");

export const SIGLAS = GEOMETRIA.estados.map((u) => u[0]);

const normaliza = (s) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

const NOMES_NORMALIZADOS = NOMES_CIDADES.map(normaliza);

export const CASA = NOMES_CIDADES.findIndex(
  (n, i) => n == "Aparecida de Goiânia" && SIGLAS[valoresMunicipios[i * 2]] == "GO",
);

export const kmDe = (i) => {
  const R = PI / 180,
    [a, b] = pontosMunicipios[i],
    [c, d] = pontosMunicipios[CASA],
    la = -b * R,
    lb = -d * R,
    dl = ((c - a) / 0.97) * R,
    h = Math.sin((lb - la) / 2) ** 2 + Math.cos(la) * Math.cos(lb) * Math.sin(dl / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
};

export const zona = (i) =>
  i < 0 || SIGLAS[valoresMunicipios[i * 2]] != "GO" ? 0 : i == CASA ? 3 : kmDe(i) <= 30 ? 2 : 1;

const sugestoes = porId("sug");

const campoCidade = porId("cid");

let marcada = -1;

let achadas = [];

const fechaSugestoes = () => {
  sugestoes.hidden = true;
  campoCidade.setAttribute("aria-expanded", "false");
  marcada = -1;
  campoCidade.removeAttribute("aria-activedescendant");
};

function escolheCidade(i) {
  defineOrigem(i);
  campoCidade.value = `${NOMES_CIDADES[i]}, ${SIGLAS[valoresMunicipios[i * 2]]}`;
  fechaSugestoes();
  atualizaLinks();
  animaPostal();
}

export function iniciaCidades() {
  campoCidade.addEventListener("input", () => {
    reabre();
    const s = normaliza(campoCidade.value);
    if (origem >= 0) {
      defineOrigem(-1);
      atualizaLinks();
      desenhaPostal();
    }
    if (s.length < 2) return fechaSugestoes();
    achadas = [];
    for (let k = 0; k < 2 && achadas.length < 200; k++)
      NOMES_NORMALIZADOS.forEach((b, i) => {
        if (k ? b.includes(" " + s) : b.startsWith(s)) achadas.push(i);
      });
    achadas = [...new Set(achadas)]
      .sort(
        (a, b) =>
          (NOMES_NORMALIZADOS[b] == s) - (NOMES_NORMALIZADOS[a] == s) ||
          NOMES_NORMALIZADOS[a].length - NOMES_NORMALIZADOS[b].length,
      )
      .slice(0, 5);
    if (!achadas.length) return fechaSugestoes();
    sugestoes.replaceChildren(
      ...achadas.map((i, n) => {
        const l = document.createElement("li");
        l.id = "s" + n;
        l.role = "option";
        l.textContent = `${NOMES_CIDADES[i]}, ${SIGLAS[valoresMunicipios[i * 2]]}`;
        l.addEventListener("pointerdown", (e) => {
          e.preventDefault();
        });
        l.addEventListener("click", () => escolheCidade(i));
        return l;
      }),
    );
    sugestoes.hidden = false;
    marcada = -1;
    campoCidade.setAttribute("aria-expanded", "true");
  });
  campoCidade.addEventListener("keydown", (e) => {
    if (sugestoes.hidden) return;
    if (e.key == "ArrowDown" || e.key == "ArrowUp") {
      e.preventDefault();
      marcada = (marcada + (e.key == "ArrowDown" ? 1 : -1) + achadas.length) % achadas.length;
      [...sugestoes.children].forEach((l, i) => l.setAttribute("aria-selected", i == marcada));
      campoCidade.setAttribute("aria-activedescendant", "s" + marcada);
    } else if (e.key == "Enter") {
      e.preventDefault();
      escolheCidade(achadas[Math.max(0, marcada)]);
    } else if (e.key == "Escape") fechaSugestoes();
  });
  campoCidade.addEventListener("blur", fechaSugestoes);
  document.querySelectorAll("input[name=as]").forEach((x) =>
    x.addEventListener("change", () => {
      reabre();
      atualizaLinks();
      desenhaPostal();
      caminha();
    }),
  );
  porId("msg").addEventListener("input", () => {
    reabre();
    atualizaLinks();
    desenhaPostal();
  });
  document.querySelector("form").addEventListener("submit", (e) => e.preventDefault());
  porId("copia").addEventListener("click", async (e) => {
    const b = e.currentTarget,
      a = b.textContent;
    try {
      await navigator.clipboard.writeText("lucas@lucasrikelmi.dev");
      b.textContent = "E-mail copiado";
    } catch {
      b.textContent = "lucas@lucasrikelmi.dev";
    }
    setTimeout(() => {
      b.textContent = a;
    }, 1800);
  });
}
