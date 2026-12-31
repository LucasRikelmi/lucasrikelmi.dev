// Quem sai para uma demonstração e volta encontra a página onde a deixou
import { TOTAL } from "../cenas/roteiro.js";
import { filme, pixelsPorPasso } from "./rolagem.js";
import { semMovimento } from "../nucleo/palco.js";

const CHAVE = "onde-parou";

// dentro dos projetos vale a posição no roteiro; depois deles, a distância do fim. Assim a volta acerta
// mesmo que a janela tenha mudado de tamanho
const fimDosProjetos = () => filme.offsetTop + filme.offsetHeight;

const lugar = () => {
  const g = (scrollY - filme.offsetTop) / pixelsPorPasso();
  return !semMovimento && g < TOTAL ? { g } : { y: scrollY - fimDosProjetos() };
};

const alturaDe = ({ g, y }) =>
  g === undefined ? fimDosProjetos() + y : filme.offsetTop + g * pixelsPorPasso();

const daCasa = (endereco) => {
  try {
    return /(^|\.)lucasrikelmi\.(dev|github\.io)$/.test(new URL(endereco).hostname);
  } catch {
    return false;
  }
};

export function iniciaVolta() {
  history.scrollRestoration = "manual";
  addEventListener("pagehide", () => {
    try {
      sessionStorage.setItem(CHAVE, JSON.stringify(lugar()));
    } catch {}
  });
  const [entrada] = performance.getEntriesByType("navigation"),
    voltou = entrada && entrada.type != "navigate";
  if (!voltou && (location.hash || !daCasa(document.referrer))) return;
  let onde = null;
  try {
    onde = JSON.parse(sessionStorage.getItem(CHAVE));
  } catch {}
  if (!onde) return;
  scrollTo({ top: alturaDe(onde), behavior: "instant" });
  // a fonte pode mudar a altura do texto: corrige uma vez, se a pessoa ainda não rolou
  const parou = scrollY;
  document.fonts.ready.then(() => {
    if (Math.abs(scrollY - parou) < 2) scrollTo({ top: alturaDe(onde), behavior: "instant" });
  });
}
