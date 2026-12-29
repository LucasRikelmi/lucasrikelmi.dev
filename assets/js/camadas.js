// Página inicial: monta os modelos em camadas, liga a abertura à rolagem e cuida da seção de stack.
// Sem JavaScript, as camadas aparecem como lista de texto.
import { placa } from "./placas.js";

const reduz = matchMedia("(prefers-reduced-motion: reduce)");
const largo = matchMedia("(min-width: 60.01em)");
const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const trecho = (v, a, b) => lim((v - a) / (b - a));
const suave = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

// ── Montagem ──
const modelos = [];
function montar(el, dono, modo) {
  const itens = [...el.querySelectorAll("li")];
  el.classList.add("montado");
  el.style.setProperty("--n1", itens.length - 1);
  itens.forEach((li, i) => {
    li.style.setProperty("--i", i);
    li.insertAdjacentHTML("afterbegin", placa(li.dataset.placa));
  });
  const m = { el, dono, modo, itens, alvo: 0, v: modo === "fecha" ? 1 : 0, visivel: false, fixado: false };
  modelos.push(m);
  return m;
}

function interativo(m) {
  const { el, itens } = m;
  const caixa = document.createElement("div");
  caixa.className = "detalhe";
  caixa.setAttribute("aria-live", "polite");
  const dica = `<p class="dica">${matchMedia("(hover: hover)").matches ? "Clique" : "Toque"} numa camada para ver o que foi decidido nela.</p>`;
  caixa.innerHTML = dica;
  el.append(caixa);
  const botoes = itens.map((li) => {
    const b = document.createElement("button");
    b.type = "button";
    b.setAttribute("aria-pressed", "false");
    b.append(li.querySelector("b"), li.querySelector("span"));
    li.querySelector("p").hidden = true;
    li.append(b);
    return b;
  });
  const escolher = (i) => {
    const igual = i < 0 || itens[i].classList.contains("ativa");
    itens.forEach((li, j) => {
      const on = !igual && i === j;
      li.classList.toggle("ativa", on);
      botoes[j].setAttribute("aria-pressed", String(on));
    });
    el.classList.toggle("escolhendo", !igual);
    caixa.innerHTML = igual ? dica : `<p><b>${botoes[i].firstChild.textContent}</b>${itens[i].querySelector(":scope > p").innerHTML}</p>`;
  };
  botoes.forEach((b, i) => {
    b.addEventListener("click", () => escolher(i));
    // Quem chega pelo teclado encontra as camadas abertas.
    b.addEventListener("focus", () => { if (b.matches(":focus-visible")) { m.fixado = true; acordar(); } });
  });
  el.addEventListener("focusout", (e) => { if (!el.contains(e.relatedTarget)) { m.fixado = false; acordar(); } });
  el.addEventListener("keydown", (e) => { if (e.key === "Escape") escolher(-1); });
  // As placas se inclinam de leve conforme o ponteiro, para o olho ler a profundidade.
  if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      m.mxAlvo = ((e.clientX - r.left) / r.width - 0.5) * 2; acordar();
    });
    el.addEventListener("pointerleave", () => { m.mxAlvo = 0; acordar(); });
  }
}

const abertura = document.querySelector(".abertura");
const primeiro = abertura.querySelector(".modelo");
const copia = primeiro.cloneNode(true); // o contato remonta o mesmo projeto
interativo(montar(primeiro, abertura, "abertura"));
document.querySelectorAll(".cena").forEach((s) => interativo(montar(s.querySelector(".modelo"), s, "cena")));
copia.querySelectorAll("b, span, p").forEach((n) => n.remove());
document.querySelector(".remonta").append(copia);
montar(copia, document.querySelector(".contato"), "fecha");

// ── Tamanho ──
function medir() {
  for (const m of modelos) {
    const n1 = m.itens.length - 1, L = m.el.parentElement.clientWidth || innerWidth;
    let k, g;
    const colunas = largo.matches && m.modo !== "fecha";
    const w = colunas ? m.el.clientWidth : Math.min(L, innerWidth - 40);
    if (m.modo === "fecha") { k = lim(w / 330, 0.6, 1.15); g = 74 * k; }
    else if (colunas) {
      const h = innerHeight - 64 - 48 - 135; // barra, folga e a caixa de detalhe
      k = lim(Math.min((w - 215) / 307, h / (238 + 112 * n1)), 0.55, 1.4);
      g = lim((h - 238 * k) / n1, 66, 128 * k);
    } else { k = lim((w - 165) / 307, 0.5, 1.1); g = Math.max(w < 330 ? 98 : 86, 108 * k); }
    m.el.style.setProperty("--k", k.toFixed(3));
    m.el.style.setProperty("--g", `${g.toFixed(1)}px`);
    m.el.style.setProperty("--rot", `${Math.max(140, w - 307 * k - 4).toFixed(0)}px`);
  }
  acordar();
}

// ── Rolagem: um laço só, reversível, que dorme quando nada muda ──
function alvo(m) {
  if (reduz.matches || m.fixado) return m.modo === "fecha" ? 0 : 1;
  const H = innerHeight;
  if (m.modo === "fecha") return 1 - trecho(H - m.dono.getBoundingClientRect().top, H * 0.35, Math.min(H, m.dono.offsetHeight) * 0.95);
  if (!largo.matches) return trecho(H - m.el.getBoundingClientRect().top, H * 0.22, H * 0.72);
  if (m.modo === "abertura") return trecho(scrollY, H * 0.04, H * 0.72);
  const r = m.dono.getBoundingClientRect();
  return trecho(-r.top, -H * 0.3, H * 0.42); // sobra trecho parado para ler
}
function pintar(m) {
  const n = m.itens.length;
  m.itens.forEach((li, i) => {
    // Abre de cima para baixo, com sobreposição; na volta, fecha na ordem inversa.
    const e = suave(trecho(m.v, i * 0.09, 1 - (n - 1 - i) * 0.09));
    li.style.setProperty("--e", (0.1 + 0.9 * e).toFixed(4));
    li.classList.toggle("fechada", e < 0.6);
  });
  m.el.style.setProperty("--v", m.v.toFixed(4)); // a câmera recua enquanto o modelo abre
  m.el.style.setProperty("--mx", (m.mx || 0).toFixed(3));
}
let quadro = 0, antes = 0;
function passo(t) {
  const dt = Math.min(50, t - antes || 16); antes = t; quadro = 0;
  const f = reduz.matches ? 1 : 1 - Math.exp(-dt / 110);
  let mexe = false;
  for (const m of modelos) {
    if (!m.visivel) continue;
    const a = m.intro ? m.intro(t) : alvo(m), b = m.mxAlvo || 0;
    m.v += (a - m.v) * f; m.mx = (m.mx || 0) + (b - (m.mx || 0)) * f;
    if (Math.abs(a - m.v) > 0.0008 || Math.abs(b - m.mx) > 0.002 || m.intro) mexe = true; else { m.v = a; m.mx = b; }
    pintar(m);
  }
  if (mexe) acordar();
}
function acordar() { if (!quadro) { if (performance.now() - antes > 60) antes = performance.now(); quadro = requestAnimationFrame(passo); } }

const olho = new IntersectionObserver((es) => {
  es.forEach((en) => { modelos.find((m) => m.el === en.target).visivel = en.isIntersecting; });
  acordar();
}, { rootMargin: "25% 0px" });
modelos.forEach((m) => { pintar(m); olho.observe(m.el); });

// Abertura: as camadas chegam separadas e se encaixam uma vez. Rolar interrompe.
if (!reduz.matches && scrollY < 40) {
  const m = modelos[0], t0 = performance.now();
  m.v = 1; pintar(m);
  m.intro = (t) => {
    const p = (t - t0 - 350) / 1000;
    if (p >= 1 || scrollY > 40) { m.intro = null; return alvo(m); }
    return p < 0 ? 1 : 1 - suave(p);
  };
}
addEventListener("scroll", acordar, { passive: true });
addEventListener("resize", medir);
largo.addEventListener("change", medir);
reduz.addEventListener("change", medir);
medir();

// ── Stack ──
const NOMES = { loc: ["Locadora", "p-loc"], can: ["Candeia", "p-candeia"], bra: ["Brasil aceso", "brasil"], sim: ["Simulador RV32", "laboratorio"], nex: ["NEXO", "p-nexo"], ben: ["Benigno", "p-benigno"] };
const muro = document.querySelector(".muro"), pecas = [...muro.children], onde = document.querySelector(".onde");
const filtros = document.querySelector(".filtros"), bfs = [...filtros.querySelectorAll("button")];
filtros.hidden = false;
pecas.forEach((li) => { const b = document.createElement("button"); b.type = "button"; b.textContent = li.textContent; b.setAttribute("aria-pressed", "false"); li.replaceChildren(b); });
const junta = (l) => (l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} e ${l.at(-1)}`);
let escolha = null;
function filtrar(chave) {
  escolha = escolha === chave ? null : chave;
  const [tipo, id] = escolha ? [escolha[0], escolha.slice(2)] : [];
  const li = tipo === "t" ? pecas[id] : null;
  const projetos = li ? li.dataset.p.split(" ") : [];
  let n = 0;
  pecas.forEach((p) => {
    const on = !escolha || (li ? p === li : tipo === "p" ? p.dataset.p.split(" ").includes(id) : p.dataset.c === id);
    n += on; p.classList.toggle("off", !on); p.classList.toggle("eu", p === li);
    p.firstChild.setAttribute("aria-pressed", String(p === li));
  });
  bfs.forEach((b) => {
    b.setAttribute("aria-pressed", String(b.dataset.f === escolha));
    b.classList.toggle("tem", projetos.includes(b.dataset.f.slice(2)) && b.dataset.f[0] === "p");
  });
  const link = (k) => `<a href="#${NOMES[k][1]}">${NOMES[k][0]}</a>`;
  onde.innerHTML = !escolha ? "" : li ? `${li.textContent} está em ${junta(projetos.map(link))}.` : tipo === "p" ? `${link(id)} usa ${n} destas tecnologias.` : "";
}
muro.addEventListener("click", (e) => { const li = e.target.closest("li"); if (li) { varrer(1); filtrar(`t:${pecas.indexOf(li)}`); } });
filtros.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { varrer(1); filtrar(b.dataset.f); } });

// Os nomes acendem conforme a seção sobe. A primeira escolha da pessoa encerra o efeito.
let livre = false;
function varrer(fim) {
  if (livre) return;
  const r = muro.getBoundingClientRect(), H = innerHeight;
  const p = fim ? 1 : lim((H * 0.92 - r.top) / Math.min(r.height * 0.95, H * 0.85));
  pecas.forEach((li, i) => li.classList.toggle("off", i / pecas.length >= p));
  if (fim) { livre = true; removeEventListener("scroll", aoRolar); }
}
const aoRolar = () => varrer(0);
if (reduz.matches) livre = true; else { addEventListener("scroll", aoRolar, { passive: true }); varrer(0); }

// ── Visor de telas ──
const visor = document.querySelector(".visor"), rolo = visor.querySelector(".rolo");
document.addEventListener("click", (e) => {
  const a = e.target.closest("a[data-ver]");
  if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  rolo.innerHTML = a.dataset.ver.split(",").map((x) => { const [n, t] = x.split(":"), [w, h] = t.split("x"); return `<img src="assets/img/${n}.webp" width="${w}" height="${h}" alt="Tela: ${n.replace("-", ", ")}">`; }).join("");
  visor.showModal(); rolo.scrollLeft = 0;
});
visor.addEventListener("click", (e) => { if (e.target === visor || e.target.closest("button")) visor.close(); });

// ── DMA contra CPU, medido no navegador com o núcleo do simulador ──
const medida = document.getElementById("medida");
new IntersectionObserver(async (es, io) => {
  if (!es.some((e) => e.isIntersecting)) return;
  io.disconnect();
  try {
    const [{ assemble }, { Machine }, { PROGRAMS }] = await Promise.all(["assembler", "machine", "programs"].map((n) => import(`../../lab/cpu/js/core/${n}.js`)));
    const rodar = (s) => { const m = new Machine(); m.load(assemble(s)); m.run(200000); return m.cycle; };
    const dma = rodar(PROGRAMS.dma.source(256)), cpu = rodar(PROGRAMS.cpucopy.source(256));
    document.getElementById("m-cpu-v").textContent = cpu.toLocaleString("pt-BR");
    document.getElementById("m-dma-v").textContent = dma.toLocaleString("pt-BR");
    document.getElementById("m-dma").style.setProperty("--v", (dma / cpu).toFixed(4));
  } catch { medida.querySelector("figcaption").textContent = "Ciclos para copiar 256 bytes"; }
}, { rootMargin: "200px" }).observe(medida);
