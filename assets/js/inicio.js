// Página inicial: liga cada cena à rolagem. Sem JavaScript ou com menos movimento, tudo aparece no estado final.
import { anima, cena, presa, passagem, redesenhar } from "./rolagem.js";
import { candeia } from "./candeia.js";
import { locadora } from "./locadora.js";
import { brasil, corrida, cofre, etapas } from "./cenas.js";
import { esteiras } from "./esteiras.js";
import { simbolo } from "./simbolos.js";

const $ = (s) => document.querySelector(s);

const f = $(".filme"); cena(f, presa(f), candeia(f));
const lo = $(".locadora"), presoLo = presa(lo), passaLo = passagem(lo.querySelector(".cena3d"), 0.25, 1.2);
cena(lo, () => (innerWidth > 960 ? presoLo() : passaLo()), locadora(lo));
const br = $("#brasil"), presoBr = presa(br), passaBr = passagem(br.querySelector("canvas"), 0.2, 0.9);
cena(br, () => (innerWidth > 960 ? presoBr() : passaBr()), brasil(br));
const medida = { cpu: 2760, dma: 242 };
const qs = $(".q-sim"); cena(qs, passagem(qs, 0.25, 0.86), corrida(qs, medida));
const qn = $(".q-nexo"); cena(qn, passagem(qn, 0.25, 0.9), cofre(qn));
const qb = $(".q-ben"); cena(qb, passagem(qb, 0.25, 0.74), etapas(qb, [["a", 0, 0.72], ["b", 0.72, 0.95]]));
document.querySelectorAll(".usa li").forEach((li) => li.insertAdjacentHTML("afterbegin", simbolo(li.dataset.i)));
esteiras($(".stack"), matchMedia("(prefers-reduced-motion: reduce)").matches);

// O endereço #p-candeia cai no fim do filme, onde está o texto do projeto.
function irCandeia() { scrollTo({ top: f.offsetTop + f.offsetHeight - innerHeight, behavior: "instant" }); }
{
  document.addEventListener("click", (e) => { if (anima() && e.target.closest('a[href="#p-candeia"]')) { e.preventDefault(); irCandeia(); } });
  if (anima() && location.hash === "#p-candeia") requestAnimationFrame(irCandeia);
}

// Ciclos medidos no navegador com o núcleo do simulador
new IntersectionObserver(async (es, io) => {
  if (!es.some((e) => e.isIntersecting)) return;
  io.disconnect();
  try {
    const [{ assemble }, { Machine }, { PROGRAMS }] = await Promise.all(["assembler", "machine", "programs"].map((n) => import(`../../lab/cpu/js/core/${n}.js`)));
    const rodar = (s) => { const m = new Machine(); m.load(assemble(s)); m.run(200000); return m.cycle; };
    medida.dma = rodar(PROGRAMS.dma.source(256)); medida.cpu = rodar(PROGRAMS.cpucopy.source(256)); redesenhar();
  } catch { /* ficam os valores já medidos */ }
}, { rootMargin: "400px" }).observe(qs);

// Visor de telas
const visor = $(".visor"), rolo = visor.querySelector(".rolo");
document.addEventListener("click", (e) => {
  const a = e.target.closest("a[data-ver]");
  if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  rolo.innerHTML = a.dataset.ver.split(",").map((x) => { const [n, t] = x.split(":"), [w, h] = t.split("x"); return `<img src="assets/img/${n}.webp" width="${w}" height="${h}" alt="Tela: ${n.replace("-", ", ")}">`; }).join("");
  visor.showModal(); rolo.scrollLeft = 0;
});
visor.addEventListener("click", (e) => { if (e.target === visor || e.target.closest("button")) visor.close(); });
