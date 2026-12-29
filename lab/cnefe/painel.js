// Brasil aceso: 5.570 municípios em canvas, sem biblioteca.
const RAMPA = ["#4f452f", "#7d6430", "#b08a34", "#e0b23c", "#ffe39a"];
const num = (v, c = 1) => v.toLocaleString("pt-BR", { minimumFractionDigits: c, maximumFractionDigits: c });
const pct = (v) => num(v * 100) + "%";
const ARTIGO = { a: ["BA", "PB"], o: ["AC", "AM", "AP", "CE", "DF", "ES", "MA", "PA", "PR", "PI", "RJ", "RN", "RS", "TO"] };
const comArtigo = (e) => (ARTIGO.a.includes(e.uf) ? "A " : ARTIGO.o.includes(e.uf) ? "O " : "") + e.nome;
const PERGUNTAS = {
  obras: { rotulo: "Obras", ic: "obras", de: "obras", por: "dom", vezes: 1000, fmt: num, cortes: [20, 35, 50, 80], faixas: ["até 20", "20 a 35", "35 a 50", "50 a 80", "80 ou mais"], un: "obras por mil domicílios", leg: "Obras por mil domicílios", lider: (e) => `${e} era onde mais se construía` },
  apartamentos: { rotulo: "Apartamentos", ic: "predio", de: "ap", por: "dom", vezes: 1, fmt: pct, cortes: [.01, .05, .15, .3], faixas: ["até 1%", "1% a 5%", "5% a 15%", "15% a 30%", "30% ou mais"], un: "dos domicílios em apartamento", leg: "Domicílios em apartamento", lider: (e) => `${e} era onde mais se morava em apartamento` },
  escolas: { rotulo: "Escolas", ic: "escola", de: "ensino", por: "hab", vezes: 10000, fmt: num, cortes: [10, 15, 22, 32], faixas: ["até 10", "10 a 15", "15 a 22", "22 a 32", "32 ou mais"], un: "estabelecimentos de ensino por 10 mil habitantes", leg: "Ensino por 10 mil habitantes", lider: (e) => `${e} tinha mais escolas por habitante` },
  saude: { rotulo: "Saúde", ic: "saude", de: "saude", por: "hab", vezes: 10000, fmt: num, cortes: [6, 10, 14, 20], faixas: ["até 6", "6 a 10", "10 a 14", "14 a 20", "20 ou mais"], un: "estabelecimentos de saúde por 10 mil habitantes", leg: "Saúde por 10 mil habitantes", lider: (e) => `${e} tinha mais unidades de saúde por habitante` },
  numero: { rotulo: "Sem número", ic: "numero", de: "sn", por: "end", vezes: 1, fmt: pct, cortes: [.05, .15, .35, .65], faixas: ["até 5%", "5% a 15%", "15% a 35%", "35% a 65%", "65% ou mais"], un: "dos endereços sem número", leg: "Endereços sem número", lider: (e) => `${e} era onde mais faltava número na porta` },
};
const PORTES = [[5e3, "Até 5 mil habitantes"], [2e4, "5 a 20 mil"], [5e4, "20 a 50 mil"], [1e5, "50 a 100 mil"], [5e5, "100 a 500 mil"], [Infinity, "Mais de 500 mil"]];
const $ = (id) => document.getElementById(id);
const calmo = matchMedia("(prefers-reduced-motion: reduce)");
const semAcento = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const icone = (n) => { const NS = "http://www.w3.org/2000/svg", e = document.createElementNS(NS, "svg"), u = document.createElementNS(NS, "use"); e.setAttribute("class", "ic"); e.setAttribute("aria-hidden", "true"); u.setAttribute("href", `#i-${n}`); e.append(u); return e; };
const cel = (tag, props = {}, ...filhos) => { const e = Object.assign(document.createElement(tag), props); e.append(...filhos); return e; };

const bruto = window.DADOS_CNEFE ?? await fetch("dados.json").then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
  .catch(() => { $("titulo").textContent = "Não deu para carregar os dados"; $("apoio").textContent = "Recarregue a página para tentar de novo."; throw new Error("dados.json"); });
const M = bruto.municipios.map((l) => Object.fromEntries(bruto.campos.map((c, i) => [c, l[i]])));
const estados = bruto.estados.map(([uf, nome], i) => ({ i, uf, nome, itens: M.filter((m) => m.uf === i) }));
estados.forEach((e) => e.itens.forEach((m, i) => { m.n = i; }));
M.forEach((m) => { m.x = m.lon * .97; m.y = -m.lat; m.busca = semAcento(m.nome); m.cor = [7, 13, 24]; });
const ordem = [...M].sort((a, b) => b.end - a.end);

const taxa = (itens, p) => { let a = 0, b = 0; for (const m of itens) { a += m[p.de]; b += m[p.por]; } return b ? a / b * p.vezes : 0; };
let chave = "obras", estado = null, cidade = null, passando = null, porte = null, banda = null;

// Conta do valor anterior até o novo no próprio elemento.
function contar(el, v, fmt) {
  const de = el._v ?? v; el._v = v; cancelAnimationFrame(el._q);
  if (calmo.matches || de === v) { el.textContent = fmt(v); return; }
  const t0 = performance.now(), passo = (t) => { const u = Math.min(1, Math.max(0, (t - t0) / 600)); el.textContent = fmt(de + (v - de) * (1 - (1 - u) ** 3)); if (u < 1) el._q = requestAnimationFrame(passo); };
  passo(t0); el._q = requestAnimationFrame(passo);
}
const noPorte = (m, i) => m.hab <= PORTES[i][0] && (i === 0 || m.hab > PORTES[i - 1][0]);
const ativo = (m) => (estado === null || m.uf === estado) && (porte === null || noPorte(m, porte)) && (banda === null || faixa(taxa([m], PERGUNTAS[chave]), PERGUNTAS[chave]) === banda);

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
// ---- malhas do IBGE: o contorno do país vem no início; os municípios, só do estado escolhido.
const malhas = {};
let contorno = null, pais = 1, brilho = 0, quadroBrilho = 0;
function montar({ t, a, g }) {
  const arcos = a.map((d) => { const p = []; let x = 0, y = 0; for (let i = 0; i < d.length; i += 2) { x += d[i]; y += d[i + 1]; p.push([(x * t[0] + t[2]) * .97, -(y * t[1] + t[3])]); } return p; });
  const usos = arcos.map(() => 0), pos = (i) => (i < 0 ? ~i : i);
  g.forEach((aneis) => aneis.forEach((an) => an.forEach((i) => usos[pos(i)]++)));
  const riscar = (indices) => { const c = new Path2D(); indices.forEach((i) => arcos[i].forEach(([x, y], n) => (n ? c.lineTo(x, y) : c.moveTo(x, y)))); return c; };
  const todos = arcos.map((_, i) => i), pontos = [];
  const areas = g.map((aneis) => { const c = new Path2D(); aneis.forEach((an) => { let n = 0; an.forEach((i) => { const l = i < 0 ? [...arcos[~i]].reverse() : arcos[i]; l.forEach(([x, y], q) => { if (n && !q) return; if (n++) c.lineTo(x, y); else c.moveTo(x, y); if (x < -33) pontos.push({ x, y }); }); }); c.closePath(); }); return c; });
  return { areas, fora: riscar(todos.filter((i) => usos[i] === 1)), dentro: riscar(todos.filter((i) => usos[i] > 1)), caixa: caixa(pontos) };
}
const baixar = (n) => fetch(`malhas/${n}.json`).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(montar);
baixar("br").then((c) => { contorno = c; if (cam) desenhar(); }).catch(() => {});
// Sem a malha, o mapa continua funcionando com os pontos.
function trazerMalha() {
  cancelAnimationFrame(quadroBrilho); brilho = 0; if (estado === null) return;
  const i = estado, surgir = () => {
    if (estado !== i) return; animar();
    const t0 = performance.now(), passo = (t) => { brilho = calmo.matches ? 1 : Math.min(1, Math.max(0, (t - t0) / 500)); desenhar(); if (brilho < 1) quadroBrilho = requestAnimationFrame(passo); };
    quadroBrilho = requestAnimationFrame(passo);
  };
  if (malhas[i]) surgir(); else baixar(estados[i].uf.toLowerCase()).then((m) => { malhas[i] = m; surgir(); }).catch(() => {});
}
const malha = () => (estado === null ? null : malhas[estado]);
const BRASIL = caixa(M.filter((m) => m.lon < -33));
// ---- zoom livre: `livre` guarda a câmera que a pessoa escolheu; nulo quer dizer enquadramento automático.
let livre = null;
const alvoCamera = () => livre ?? enquadrar();
function enquadrar() {
  const b = estado === null ? BRASIL : malha()?.caixa ?? caixa(estados[estado].itens);
  const estreito = L < 560;
  const folga = estreito ? 16 : 56;
  // No estado, o desenho fica à direita da busca e da legenda para nada cobrir o contorno.
  const lado = estado === null || L < 700 ? 0 : 270, borda = lado ? 28 : folga;
  const k = Math.min((L - lado - borda * 2) / b.w, (A - folga * 2) / b.h);
  return { x: b.x - lado / 2 / k, y: b.y, k, b };
}
const ZOOM = 14;
// Aplica a câmera pedida dentro dos limites: nunca menor que o enquadramento, nunca longe do desenho.
function ajustar(x, y, k, suave) {
  const f = enquadrar(), lim = (v, c, t) => Math.min(c + t / 2, Math.max(c - t / 2, v));
  livre = k <= f.k * 1.02 ? null : { x: lim(x, f.b.x, f.b.w), y: lim(y, f.b.y, f.b.h), k: Math.min(k, f.k * ZOOM) };
  if (suave) animar(); else { concluir(); cam = { ...alvoCamera() }; desenhar(); }
  tela.classList.toggle("livre", !!livre); $("menos").disabled = $("enquadrar").disabled = !livre; $("mais").disabled = !!livre && livre.k >= f.k * ZOOM * .999;
}
// Amplia mantendo parado o lugar que está sob o ponteiro.
function ampliar(vezes, x = L / 2, y = A / 2, suave) {
  const c = suave ? alvoCamera() : cam, f = enquadrar(), k = Math.min(f.k * ZOOM, c.k * vezes), mx = (x - L / 2) / c.k + c.x, my = (y - A / 2) / c.k + c.y;
  ajustar(mx - (x - L / 2) / k, my - (y - A / 2) / k, k, suave);
}
const px = (m) => [(m.x - cam.x) * cam.k + L / 2 , (m.y - cam.y) * cam.k + A / 2];
const raio = (m) => (.7 + Math.sqrt(m.end) / 118) * Math.min(L, A) / 700 * Math.min(2.4, Math.sqrt(cam.k / camBrasil())) + .35;
const camBrasil = () => { const f = L < 560 ? 16 : 56; return Math.min((L - f * 2) / BRASIL.w, (A - f * 2) / BRASIL.h); };
function desenhar() {
  const d = devicePixelRatio || 1;
  ctx.setTransform(d, 0, 0, d, 0, 0); ctx.clearRect(0, 0, L, A);
  const mapear = () => ctx.setTransform(d * cam.k, 0, 0, d * cam.k, d * (L / 2 - cam.x * cam.k), d * (A / 2 - cam.y * cam.k));
  const traco = (c, cor, larg) => { ctx.strokeStyle = cor; ctx.lineWidth = larg / cam.k; ctx.stroke(c); };
  const local = malha(); ctx.lineJoin = "round"; mapear();
  if (contorno && pais) { ctx.globalAlpha = pais; traco(contorno.dentro, "#374d74", 1); traco(contorno.fora, "#4a6490", 1.25); }
  // Enquanto a malha municipal não chega, o estado já aparece com o próprio contorno.
  if (contorno && estado !== null && !(local && brilho === 1)) { ctx.globalAlpha = 1 - pais; traco(contorno.areas[estado], "#9db0cb", 1.75); }
  if (local && brilho) {
    for (const m of estados[estado].itens) { ctx.globalAlpha = brilho * (.06 + .46 * m.a); ctx.fillStyle = `rgb(${m.cor[0] | 0},${m.cor[1] | 0},${m.cor[2] | 0})`; ctx.fill(local.areas[m.n]); }
    ctx.globalAlpha = brilho; traco(local.dentro, "#6f84a6", .9); traco(local.fora, "#9db0cb", 1.75);
  }
  ctx.globalAlpha = 1; ctx.setTransform(d, 0, 0, d, 0, 0);
  for (const m of ordem) {
    if (m.a < .004) continue;
    const [x, y] = px(m); if (x < -40 || y < -40 || x > L + 40 || y > A + 40) continue;
    ctx.globalAlpha = m.a;
    ctx.fillStyle = `rgb(${m.cor[0] | 0},${m.cor[1] | 0},${m.cor[2] | 0})`;
    ctx.beginPath(); ctx.arc(x, y, raio(m), 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
  const foco = passando ?? cidade;
  if (foco && local && foco.uf === estado) { mapear(); traco(local.areas[foco.n], "#e9f0fa", 2.5); ctx.setTransform(d, 0, 0, d, 0, 0); }
  if (foco) { const [x, y] = px(foco); ctx.strokeStyle = "#e9f0fa"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, raio(foco) + 5, 0, 7); ctx.stroke();
    if (onda < 1 && foco === cidade) { ctx.globalAlpha = 1 - onda; ctx.beginPath(); ctx.arc(x, y, raio(foco) + 5 + onda * 34, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; } }
}
let onda = 1, quadroOnda = 0;
function pulsar() {
  cancelAnimationFrame(quadroOnda); onda = 1; desenhar(); if (calmo.matches || !cidade) return;
  const t0 = performance.now(), passo = (t) => { onda = Math.min(1, Math.max(0, (t - t0) / 700)); desenhar(); if (onda < 1) quadroOnda = requestAnimationFrame(passo); };
  quadroOnda = requestAnimationFrame(passo);
}
// Termina de uma vez a transição de cor em curso, para o gesto não disputar a câmera com ela.
function concluir() { cancelAnimationFrame(quadro); pais = estado === null ? 1 : 0; for (const m of M) { m.a = m.a1; m.cor = m.c1; } }
function animar(imediato) {
  const p = PERGUNTAS[chave], fim = alvoCamera(), de = cam ?? fim;
  M.forEach((m) => { m.a0 = m.a ?? 1; m.a1 = ativo(m) ? 1 : estado !== null && m.uf !== estado ? 0 : .1; m.c0 = m.cor; m.c1 = RGB[faixa(taxa([m], p), p)]; });
  cancelAnimationFrame(quadro);
  const pais0 = pais, pais1 = estado === null ? 1 : 0;
  const t0 = performance.now(), dura = imediato || calmo.matches ? 0 : 650;
  const passo = (t) => {
    const u = dura ? Math.min(1, Math.max(0, (t - t0) / dura)) : 1, e = 1 - (1 - u) ** 3;
    cam = { x: de.x + (fim.x - de.x) * e, y: de.y + (fim.y - de.y) * e, k: de.k * (fim.k / de.k) ** e };
    pais = pais0 + (pais1 - pais0) * e;
    for (const m of M) { m.a = m.a0 + (m.a1 - m.a0) * e; m.cor = m.c0.map((v, i) => v + (m.c1[i] - v) * e); }
    desenhar(); if (u < 1) quadro = requestAnimationFrame(passo);
  };
  passo(t0);
  if (dura) quadro = requestAnimationFrame(passo);
}
function medir() {
  const r = tela.getBoundingClientRect(); if (!r.width || (r.width === L && r.height === A)) return;
  L = r.width; A = r.height; const d = devicePixelRatio || 1; tela.width = L * d; tela.height = A * d; cam = livre = null; animar(true); ajustar(0, 0, 0);
}
function perto(ev, limite) {
  const r = tela.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top;
  const local = malha();
  if (local) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); const mx = (x - L / 2) / cam.k + cam.x, my = (y - A / 2) / cam.k + cam.y, dono = estados[estado].itens.find((m) => ctx.isPointInPath(local.areas[m.n], mx, my)); ctx.restore(); if (dono) return ativo(dono) ? dono : null; }
  let melhor = null, dist = limite;
  for (const m of M) { if (!ativo(m)) continue; const [a, b] = px(m), d = Math.max(0, Math.hypot(a - x, b - y) - raio(m)); if (d < dist || (d === dist && melhor && m.end < melhor.end)) { dist = d; melhor = m; } }
  return melhor;
}
let puxando = null, arrastou = false, dedos = null, quadroAviso = 0;
const ponto = (e) => { const r = tela.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
const mover = (dx, dy) => ajustar(cam.x - dx / cam.k, cam.y - dy / cam.k, cam.k);
// A roda sozinha rola a página; com Ctrl ou ⌘ (e na pinça do touchpad, que chega como Ctrl) ela amplia.
tela.addEventListener("wheel", (e) => {
  if (!e.ctrlKey && !e.metaKey) { $("aviso").classList.add("ver"); clearTimeout(quadroAviso); quadroAviso = setTimeout(() => $("aviso").classList.remove("ver"), 1400); return; }
  e.preventDefault(); $("aviso").classList.remove("ver");
  const passo = Math.max(-60, Math.min(60, e.deltaY * (e.deltaMode === 1 ? 16 : 1)));
  ampliar(Math.exp(-passo * .006), ...ponto(e));
}, { passive: false });
tela.addEventListener("pointerdown", (e) => { arrastou = false; if (e.pointerType === "touch" || e.button || !livre) return; puxando = [e.clientX, e.clientY]; });
addEventListener("pointermove", (e) => {
  if (!puxando) return; const dx = e.clientX - puxando[0], dy = e.clientY - puxando[1];
  if (!arrastou && Math.hypot(dx, dy) < 5) return;
  arrastou = true; puxando = [e.clientX, e.clientY]; tela.classList.add("puxa"); mover(dx, dy);
});
for (const t of ["pointerup", "pointercancel"]) addEventListener(t, () => { puxando = null; tela.classList.remove("puxa"); });
// No toque, um dedo só move o mapa depois de ampliado; antes disso ele continua rolando a página.
const lerDedos = (e) => { const t = [...e.touches].slice(0, 2).map(ponto), n = t.length; return { n, x: t.reduce((s, p) => s + p[0], 0) / n, y: t.reduce((s, p) => s + p[1], 0) / n, d: n > 1 ? Math.hypot(t[0][0] - t[1][0], t[0][1] - t[1][1]) : 0 }; };
tela.addEventListener("touchstart", (e) => { dedos = lerDedos(e); if (dedos.n > 1) e.preventDefault(); }, { passive: false });
tela.addEventListener("touchmove", (e) => {
  const d = lerDedos(e); if (!dedos || (d.n < 2 && !livre)) return;
  if (d.n < 2 && !arrastou && Math.hypot(d.x - dedos.x, d.y - dedos.y) < 8) return;
  e.preventDefault(); arrastou = true;
  if (d.n === dedos.n) { mover(d.x - dedos.x, d.y - dedos.y); if (d.n > 1 && dedos.d) ampliar(d.d / dedos.d, d.x, d.y); }
  dedos = d;
}, { passive: false });
tela.addEventListener("touchend", (e) => { dedos = e.touches.length ? lerDedos(e) : null; });
$("mais").onclick = () => ampliar(1.8, undefined, undefined, true);
$("menos").onclick = () => ampliar(1 / 1.8, undefined, undefined, true);
$("enquadrar").onclick = () => ajustar(0, 0, 0, true);
tela.addEventListener("pointermove", (e) => { if (e.pointerType === "touch" || puxando) return; const m = perto(e, 10); if (m !== passando) { passando = m; tela.style.cursor = m ? "pointer" : ""; ficha(); desenhar(); } });
tela.addEventListener("pointerleave", () => { if (passando) { passando = null; ficha(); desenhar(); } });
tela.addEventListener("click", (e) => {
  if (arrastou) { arrastou = false; return; }
  cidade = perto(e, 18); passando = null; ficha(); pulsar(); });

// ---- textos e listas
function ficha() {
  const m = passando ?? cidade, f = $("ficha"); f.hidden = !m; if (!m) return;
  if (!f.firstChild) {
    const nome = cel("span"), valor = cel("strong"), un = cel("span"), pos = cel("span"), hab = cel("span");
    const barras = ["eu", "", ""].map((c) => cel("i", { className: c })), rotulos = barras.map(() => cel("em"));
    f._p = { nome, valor, un, pos, hab, barras, rotulos };
    f.append(cel("b", {}, icone("pino"), nome), valor, un, cel("div", { className: "comp" }, ...barras.flatMap((b, i) => [rotulos[i], cel("div", {}, b)])), pos, hab);
  }
  const p = PERGUNTAS[chave], v = taxa([m], p), q = f._p, tres = [v, taxa(estados[m.uf].itens, p), taxa(M, p)], max = Math.max(...tres);
  q.nome.textContent = `${m.nome} (${estados[m.uf].uf})`; contar(q.valor, v, p.fmt); q.un.textContent = p.un;
  ["Cidade", estados[m.uf].uf, "Brasil"].forEach((t, i) => { q.rotulos[i].textContent = t; q.barras[i].style.width = `${max ? tres[i] / max * 100 : 0}%`; });
  q.pos.textContent = `${(1 + M.filter((o) => taxa([o], p) > v).length).toLocaleString("pt-BR")}ª maior taxa entre 5.570`;
  q.hab.textContent = `${m.hab.toLocaleString("pt-BR")} habitantes`;
}
const linha = (nome, onclick) => {
  const barra = cel("i"), valor = cel("em"), corpo = cel("button", { type: "button", className: "linha", onclick }, cel("span", { textContent: nome, title: nome }), cel("div", {}, barra), valor);
  barra.style.width = "0%";
  return Object.assign(cel("li", {}, corpo), { corpo, por(v, max, p) { contar(valor, v, p.fmt); barra.style.width = `${max ? v / max * 100 : 0}%`; } });
};
const filtrar = (fn) => { fn(); if (cidade && !ativo(cidade)) cidade = null; passando = null; mudar(); };
const paraMapa = () => $("mapa").scrollIntoView({ block: "center", behavior: calmo.matches ? "auto" : "smooth" });
const linhasEstado = estados.map((e) => linha(e.nome, () => { filtrar(() => { estado = estado === e.i ? null : e.i; }); if (innerWidth <= 960) paraMapa(); }));
const linhasPorte = PORTES.map(([, nome], i) => linha(nome, () => { filtrar(() => { porte = porte === i ? null : i; }); paraMapa(); }));
$("estados").append(...linhasEstado); $("porte").append(...linhasPorte);
// Reordena os estados deslizando cada linha da posição antiga para a nova.
function reordenar(lista) {
  const ol = $("estados"), antes = linhasEstado.map((l) => l.offsetTop), foco = document.activeElement;
  ol.append(...lista.map(({ e }) => linhasEstado[e.i])); if (ol.contains(foco)) foco.focus({ preventScroll: true });
  if (!calmo.matches) linhasEstado.forEach((l, i) => { const d = antes[i] - l.offsetTop; if (d) l.animate([{ transform: `translateY(${d}px)` }, { transform: "none" }], { duration: 600, easing: "cubic-bezier(.2,.7,.1,1)" }); });
}
const trocar = (el, t) => { if (el.textContent === t) return; el.textContent = t; el.classList.remove("troca"); void el.offsetWidth; el.classList.add("troca"); };
let ordemAtual = "";
function pintar() {
  const p = PERGUNTAS[chave], brasil = taxa(M, p), itens = estado === null ? M : estados[estado].itens;
  const lista = estados.map((e) => ({ e, v: taxa(e.itens, p) })).sort((a, b) => b.v - a.v);
  for (const b of $("perguntas").children) b.setAttribute("aria-pressed", b.dataset.k === chave);
  if (estado === null) {
    trocar($("titulo"), p.lider(comArtigo(lista[0].e))); trocar($("apoio"), `${p.fmt(lista[0].v)} ${p.un}. No Brasil, ${p.fmt(brasil)}.`);
  } else {
    const n = lista.findIndex((l) => l.e.i === estado);
    trocar($("titulo"), `${estados[estado].nome}: ${p.fmt(lista[n].v)} ${p.un}`); trocar($("apoio"), `${n + 1}ª maior taxa entre os 27. No Brasil, ${p.fmt(brasil)}.`);
  }
  $("legenda-nome").textContent = p.leg;
  if ($("legenda").dataset.k !== chave) {
    $("legenda").dataset.k = chave;
    $("legenda").replaceChildren(...p.faixas.map((t, i) => { const q = cel("i"); q.style.background = RAMPA[i]; return cel("li", {}, cel("button", { type: "button", onclick: () => filtrar(() => { banda = banda === i ? null : i; }) }, q, t)); }));
  }
  [...$("legenda").children].forEach((l, i) => l.firstChild.setAttribute("aria-pressed", banda === i));
  if (ordemAtual !== chave) { ordemAtual = chave; reordenar(lista); }
  lista.forEach(({ e, v }) => { linhasEstado[e.i].por(v, lista[0].v, p); linhasEstado[e.i].corpo.setAttribute("aria-pressed", estado === e.i); });
  $("t-cidades").textContent = "Maiores taxas entre cidades com 100 mil habitantes ou mais" + (estado === null ? "" : `, ${estados[estado].uf}`);
  if ($("cidades").dataset.k !== `${chave}/${estado}`) {
    $("cidades").dataset.k = `${chave}/${estado}`;
    const grandes = itens.filter((m) => m.hab >= 1e5).map((m) => ({ m, v: taxa([m], p) })).sort((a, b) => b.v - a.v).slice(0, 10);
    $("cidades").replaceChildren(...(grandes.length ? grandes.map(({ m, v }, i) => {
      const l = linha(`${m.nome} (${estados[m.uf].uf})`, () => { cidade = m; passando = porte = banda = null; mudar(); pulsar(); paraMapa(); });
      l.style.animationDelay = `${i * 35}ms`; l.por(v, 0, p); requestAnimationFrame(() => l.por(v, grandes[0].v, p)); return l;
    }) : [cel("li", { className: "vazio", textContent: "Nenhuma cidade desse tamanho no estado." })]));
  }
  const g = PORTES.map((_, i) => { const x = itens.filter((m) => noPorte(m, i)); return { n: x.length, v: taxa(x, p) }; }), topo = Math.max(...g.map((x) => x.v));
  g.forEach((x, i) => { linhasPorte[i].hidden = !x.n; linhasPorte[i].por(x.v, topo, p); linhasPorte[i].corpo.setAttribute("aria-pressed", porte === i); });
  const n = M.filter(ativo).length, chips = [];
  if (porte !== null) chips.push([PORTES[porte][1], () => { porte = null; }]);
  if (banda !== null) chips.push([p.faixas[banda], () => { banda = null; }]);
  $("filtros").replaceChildren(...chips.map(([t, tirar]) => cel("button", { type: "button", title: "Tirar o filtro", onclick: () => filtrar(tirar) }, t, icone("fechar"))), ...(chips.length ? [cel("span", { textContent: `${n.toLocaleString("pt-BR")} ${n === 1 ? "município" : "municípios"}` })] : []));
  $("tudo").hidden = estado === null; ficha();
}
let estadoAntes = null;
function mudar() { pintar(); if (estado !== estadoAntes) livre = null; ajustar(alvoCamera().x, alvoCamera().y, alvoCamera().k, true); if (estado !== estadoAntes) { estadoAntes = estado; trazerMalha(); } }
$("perguntas").append(...Object.entries(PERGUNTAS).map(([k, p]) => { const b = cel("button", { type: "button", onclick: () => filtrar(() => { chave = k; banda = null; }) }, icone(p.ic), p.rotulo); b.dataset.k = k; return b; }));
$("tudo").onclick = () => { livre = null; estado = cidade = porte = banda = null; mudar(); };

// ---- busca
const irPara = (m) => { cidade = m; passando = null; if (!ativo(m)) { porte = banda = null; if (estado !== m.uf) estado = null; mudar(); } $("cidade").value = m.nome; $("achados").hidden = true; if (livre) ajustar(m.x, m.y, livre.k, true); ficha(); pulsar(); };
const achar = () => { const q = semAcento($("cidade").value.trim()); return q.length < 2 ? null : M.filter((m) => m.busca.includes(q)).sort((a, b) => b.busca.startsWith(q) - a.busca.startsWith(q) || b.hab - a.hab).slice(0, 5); };
$("cidade").addEventListener("input", () => {
  const r = achar(); $("achados").hidden = !r;
  if (r) $("achados").replaceChildren(...(r.length ? r.map((m) => cel("li", {}, cel("button", { type: "button", textContent: `${m.nome} (${estados[m.uf].uf})`, onclick: () => irPara(m) }))) : [cel("li", { textContent: "Nenhum município com esse nome" })]));
});
$("busca").addEventListener("submit", (e) => { e.preventDefault(); const r = achar(); if (r?.length) irPara(r[0]); });
$("busca").addEventListener("keydown", (e) => { if (e.key === "Escape") $("achados").hidden = true; });

pintar(); new ResizeObserver(medir).observe(tela); medir();
