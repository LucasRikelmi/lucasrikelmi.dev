// Brasil aceso: 5.570 municípios em canvas, sem biblioteca.
const RAMPA = ["#4f452f", "#7d6430", "#b08a34", "#e0b23c", "#ffe39a"];
const num = (v, c = 1) => v.toLocaleString("pt-BR", { minimumFractionDigits: c, maximumFractionDigits: c });
const pct = (v) => num(v * 100) + "%";
const ARTIGO = { a: ["BA", "PB"], o: ["AC", "AM", "AP", "CE", "DF", "ES", "MA", "PA", "PR", "PI", "RJ", "RN", "RS", "TO"] };
const comArtigo = (e) => (ARTIGO.a.includes(e.uf) ? "A " : ARTIGO.o.includes(e.uf) ? "O " : "") + e.nome;
const PERGUNTAS = {
  obras: { rotulo: "Obras", de: "obras", por: "dom", vezes: 1000, fmt: num, cortes: [20, 35, 50, 80], faixas: ["até 20", "20 a 35", "35 a 50", "50 a 80", "80 ou mais"], un: "obras por mil domicílios", leg: "Obras por mil domicílios", lider: (e) => `${e} era onde mais se construía` },
  apartamentos: { rotulo: "Apartamentos", de: "ap", por: "dom", vezes: 1, fmt: pct, cortes: [.01, .05, .15, .3], faixas: ["até 1%", "1% a 5%", "5% a 15%", "15% a 30%", "30% ou mais"], un: "dos domicílios em apartamento", leg: "Domicílios em apartamento", lider: (e) => `${e} era onde mais se morava em apartamento` },
  escolas: { rotulo: "Escolas", de: "ensino", por: "hab", vezes: 10000, fmt: num, cortes: [10, 15, 22, 32], faixas: ["até 10", "10 a 15", "15 a 22", "22 a 32", "32 ou mais"], un: "estabelecimentos de ensino por 10 mil habitantes", leg: "Ensino por 10 mil habitantes", lider: (e) => `${e} tinha mais escolas por habitante` },
  saude: { rotulo: "Saúde", de: "saude", por: "hab", vezes: 10000, fmt: num, cortes: [6, 10, 14, 20], faixas: ["até 6", "6 a 10", "10 a 14", "14 a 20", "20 ou mais"], un: "estabelecimentos de saúde por 10 mil habitantes", leg: "Saúde por 10 mil habitantes", lider: (e) => `${e} tinha mais unidades de saúde por habitante` },
  numero: { rotulo: "Sem número", de: "sn", por: "end", vezes: 1, fmt: pct, cortes: [.05, .15, .35, .65], faixas: ["até 5%", "5% a 15%", "15% a 35%", "35% a 65%", "65% ou mais"], un: "dos endereços sem número", leg: "Endereços sem número", lider: (e) => `${e} era onde mais faltava número na porta` },
};
const PORTES = [[5e3, "Até 5 mil habitantes"], [2e4, "5 a 20 mil"], [5e4, "20 a 50 mil"], [1e5, "50 a 100 mil"], [5e5, "100 a 500 mil"], [Infinity, "Mais de 500 mil"]];
const $ = (id) => document.getElementById(id);
const calmo = matchMedia("(prefers-reduced-motion: reduce)");
const semAcento = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const cel = (tag, props = {}, ...filhos) => { const e = Object.assign(document.createElement(tag), props); e.append(...filhos); return e; };

const bruto = window.DADOS_CNEFE ?? await fetch("dados.json").then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
  .catch(() => { $("titulo").textContent = "Não deu para carregar os dados"; $("apoio").textContent = "Recarregue a página para tentar de novo."; throw new Error("dados.json"); });
const M = bruto.municipios.map((l) => Object.fromEntries(bruto.campos.map((c, i) => [c, l[i]])));
const estados = bruto.estados.map(([uf, nome], i) => ({ i, uf, nome, itens: M.filter((m) => m.uf === i) }));
M.forEach((m) => { m.x = m.lon * .97; m.y = -m.lat; m.busca = semAcento(m.nome); m.cor = [7, 13, 24]; });
const ordem = [...M].sort((a, b) => b.end - a.end);

const taxa = (itens, p) => { let a = 0, b = 0; for (const m of itens) { a += m[p.de]; b += m[p.por]; } return b ? a / b * p.vezes : 0; };
let chave = "obras", estado = null, cidade = null, passando = null;

// ---- mapa
const tela = $("mapa"), ctx = tela.getContext("2d");
let L = 0, A = 0, cam = null, quadro = 0;
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const RGB = RAMPA.map(rgb);
const faixa = (v, p) => p.cortes.filter((c) => v >= c).length;
function caixa(itens) {
  let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
  for (const m of itens) { a = Math.min(a, m.x); b = Math.min(b, m.y); c = Math.max(c, m.x); d = Math.max(d, m.y); }
  return { x: (a + c) / 2, y: (b + d) / 2, w: Math.max(c - a, 1.6), h: Math.max(d - b, 1.6) };
}
const BRASIL = caixa(M.filter((m) => m.lon < -33));
function alvoCamera() {
  const b = estado === null ? BRASIL : caixa(estados[estado].itens);
  const estreito = L < 560;
  const folga = estreito ? 16 : 56;
  return { x: b.x, y: b.y, k: Math.min((L - folga * 2) / b.w, (A - folga * 2) / b.h) };
}
const px = (m) => [(m.x - cam.x) * cam.k + L / 2 , (m.y - cam.y) * cam.k + A / 2];
const raio = (m) => (.7 + Math.sqrt(m.end) / 118) * Math.min(L, A) / 700 * Math.min(2.4, Math.sqrt(cam.k / camBrasil())) + .35;
const camBrasil = () => { const f = L < 560 ? 16 : 56; return Math.min((L - f * 2) / BRASIL.w, (A - f * 2) / BRASIL.h); };
function desenhar() {
  const d = devicePixelRatio || 1;
  ctx.setTransform(d, 0, 0, d, 0, 0); ctx.clearRect(0, 0, L, A);
  for (const m of ordem) {
    const [x, y] = px(m); if (x < -40 || y < -40 || x > L + 40 || y > A + 40) continue;
    ctx.globalAlpha = estado === null || m.uf === estado ? 1 : .16;
    ctx.fillStyle = `rgb(${m.cor[0] | 0},${m.cor[1] | 0},${m.cor[2] | 0})`;
    ctx.beginPath(); ctx.arc(x, y, raio(m), 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
  const foco = passando ?? cidade;
  if (foco) { const [x, y] = px(foco); ctx.strokeStyle = "#e9f0fa"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, raio(foco) + 5, 0, 7); ctx.stroke(); }
}
function animar(imediato) {
  const p = PERGUNTAS[chave], fim = alvoCamera(), de = cam ?? fim;
  M.forEach((m) => { m.c0 = m.cor; m.c1 = RGB[faixa(taxa([m], p), p)]; });
  cancelAnimationFrame(quadro);
  const t0 = performance.now(), dura = imediato || calmo.matches ? 0 : 650;
  const passo = (t) => {
    const u = dura ? Math.min(1, Math.max(0, (t - t0) / dura)) : 1, e = 1 - (1 - u) ** 3;
    cam = { x: de.x + (fim.x - de.x) * e, y: de.y + (fim.y - de.y) * e, k: de.k * (fim.k / de.k) ** e };
    for (const m of M) m.cor = m.c0.map((v, i) => v + (m.c1[i] - v) * e);
    desenhar(); if (u < 1) quadro = requestAnimationFrame(passo);
  };
  passo(t0);
  if (dura) quadro = requestAnimationFrame(passo);
}
function medir() {
  const r = tela.getBoundingClientRect(); if (!r.width || (r.width === L && r.height === A)) return;
  L = r.width; A = r.height; const d = devicePixelRatio || 1; tela.width = L * d; tela.height = A * d; cam = null; animar(true);
}
function perto(ev, limite) {
  const r = tela.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top;
  let melhor = null, dist = limite;
  for (const m of M) { if (estado !== null && m.uf !== estado) continue; const [a, b] = px(m), d = Math.max(0, Math.hypot(a - x, b - y) - raio(m)); if (d < dist || (d === dist && melhor && m.end < melhor.end)) { dist = d; melhor = m; } }
  return melhor;
}
tela.addEventListener("pointermove", (e) => { if (e.pointerType === "touch") return; const m = perto(e, 10); if (m !== passando) { passando = m; tela.style.cursor = m ? "pointer" : ""; ficha(); desenhar(); } });
tela.addEventListener("pointerleave", () => { if (passando) { passando = null; ficha(); desenhar(); } });
tela.addEventListener("click", (e) => { cidade = perto(e, 18); passando = null; ficha(); desenhar(); });

// ---- textos e listas
function ficha() {
  const m = passando ?? cidade, f = $("ficha"); f.hidden = !m; if (!m) return;
  const p = PERGUNTAS[chave], v = taxa([m], p), pos = 1 + M.filter((o) => taxa([o], p) > v).length;
  f.replaceChildren(cel("b", { textContent: `${m.nome} (${estados[m.uf].uf})` }), cel("strong", { textContent: p.fmt(v) }), cel("span", { textContent: p.un }),
    cel("span", { textContent: `${pos.toLocaleString("pt-BR")}ª maior taxa entre 5.570` }), cel("span", { textContent: `${m.hab.toLocaleString("pt-BR")} habitantes` }));
}
const linha = (nome, v, max, p, props) => {
  const b = cel("i"); b.style.width = `${max ? v / max * 100 : 0}%`;
  return cel("li", {}, cel(props ? "button" : "div", { className: "linha", ...props }, cel("span", { textContent: nome, title: nome }), b, cel("em", { textContent: p.fmt(v) })));
};
function pintar(foco) {
  const p = PERGUNTAS[chave], brasil = taxa(M, p), itens = estado === null ? M : estados[estado].itens;
  const lista = estados.map((e) => ({ e, v: taxa(e.itens, p) })).sort((a, b) => b.v - a.v);
  for (const b of $("perguntas").children) b.setAttribute("aria-pressed", b.dataset.k === chave);
  if (estado === null) {
    $("titulo").textContent = p.lider(comArtigo(lista[0].e));
    $("apoio").textContent = `${p.fmt(lista[0].v)} ${p.un}. No Brasil, ${p.fmt(brasil)}.`;
  } else {
    const n = lista.findIndex((l) => l.e.i === estado), v = lista[n].v;
    $("titulo").textContent = `${estados[estado].nome}: ${p.fmt(v)} ${p.un}`;
    $("apoio").textContent = `${n + 1}ª maior taxa entre os 27. No Brasil, ${p.fmt(brasil)}.`;
  }
  $("legenda-nome").textContent = p.leg;
  $("legenda").replaceChildren(...p.faixas.map((t, i) => { const q = cel("i"); q.style.background = RAMPA[i]; return cel("li", {}, q, t); }));
  $("estados").replaceChildren(...lista.map(({ e, v }) => { const li = linha(e.nome, v, lista[0].v, p, { type: "button", onclick: () => { estado = estado === e.i ? null : e.i; cidade = passando = null; mudar(e.i); if (innerWidth <= 960) $("titulo").scrollIntoView({ behavior: calmo.matches ? "auto" : "smooth" }); } }); li.firstChild.setAttribute("aria-pressed", estado === e.i); li.firstChild.dataset.e = e.i; return li; }));
  if (foco !== undefined) $("estados").querySelector(`[data-e="${foco}"]`)?.focus({ preventScroll: true });
  const grandes = itens.filter((m) => m.hab >= 1e5).map((m) => ({ m, v: taxa([m], p) })).sort((a, b) => b.v - a.v).slice(0, 10);
  $("t-cidades").textContent = "Maiores taxas entre cidades com 100 mil habitantes ou mais" + (estado === null ? "" : `, ${estados[estado].uf}`);
  $("cidades").replaceChildren(...(grandes.length ? grandes.map(({ m, v }) => linha(`${m.nome} (${estados[m.uf].uf})`, v, grandes[0].v, p, { type: "button", onclick: () => { cidade = m; ficha(); desenhar(); $("mapa").scrollIntoView({ block: "center", behavior: calmo.matches ? "auto" : "smooth" }); } })) : [cel("li", { className: "vazio", textContent: "Nenhuma cidade desse tamanho no estado." })]));
  let min = 0; const g = PORTES.map(([max, nome]) => { const x = itens.filter((m) => m.hab > min && m.hab <= max); min = max; return { nome, n: x.length, v: taxa(x, p) }; }).filter((x) => x.n);
  $("porte").replaceChildren(...g.map((x) => linha(x.nome, x.v, Math.max(...g.map((y) => y.v)), p)));
  $("tudo").hidden = estado === null; ficha();
}
function mudar(foco) { pintar(foco); animar(); }
$("perguntas").append(...Object.entries(PERGUNTAS).map(([k, p]) => { const b = cel("button", { type: "button", textContent: p.rotulo, onclick: () => { chave = k; mudar(); } }); b.dataset.k = k; return b; }));
$("tudo").onclick = () => { estado = cidade = null; mudar(); };

// ---- busca
const irPara = (m) => { cidade = m; passando = null; if (estado !== null && estado !== m.uf) { estado = null; mudar(); } $("cidade").value = m.nome; $("achados").hidden = true; ficha(); desenhar(); };
const achar = () => { const q = semAcento($("cidade").value.trim()); return q.length < 2 ? null : M.filter((m) => m.busca.includes(q)).sort((a, b) => b.busca.startsWith(q) - a.busca.startsWith(q) || b.hab - a.hab).slice(0, 5); };
$("cidade").addEventListener("input", () => {
  const r = achar(); $("achados").hidden = !r;
  if (r) $("achados").replaceChildren(...(r.length ? r.map((m) => cel("li", {}, cel("button", { type: "button", textContent: `${m.nome} (${estados[m.uf].uf})`, onclick: () => irPara(m) }))) : [cel("li", { textContent: "Nenhum município com esse nome" })]));
});
$("busca").addEventListener("submit", (e) => { e.preventDefault(); const r = achar(); if (r?.length) irPara(r[0]); });
$("busca").addEventListener("keydown", (e) => { if (e.key === "Escape") $("achados").hidden = true; });

pintar(); new ResizeObserver(medir).observe(tela); medir();
