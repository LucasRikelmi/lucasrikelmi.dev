// Mapa da cidade: a rolagem da página move a câmera de quadra em quadra.
// Duas telas sobrepostas: #mapa-base só é redesenhada quando a câmera se move;
// #mapa-vivo (carros e cenas) é leve e roda enquanto o mapa está visível.
import { PONTOS } from "./brasil.js";

const palco = document.getElementById("palco");
const base = document.getElementById("mapa-base");
const vivo = document.getElementById("mapa-vivo");
const cb = base.getContext("2d");
const cv = vivo.getContext("2d");
const reduzido = matchMedia("(prefers-reduced-motion: reduce)");
const estreito = matchMedia("(max-width: 60em)");

const TAU = Math.PI * 2;
const RAD = Math.PI / 180;
const SETORES = 16;
const ANEIS = [[64, 132], [148, 222], [246, 326], [342, 424], [440, 524], [548, 634], [650, 740], [756, 850], [866, 960]];
const PARQUES = new Set(["1-3", "2-3", "1-15", "4-13", "4-14", "5-2", "3-6"]);
// Ordem do percurso. `ang` cresce sempre, para a câmera girar num sentido só.
const PROJETOS = [
  { id: "candeia", nome: "Candeia", quadra: "2-12", ang: 281.25, cor: "#ffcb05", texto: "#10312c", cena: cenaCandeia },
  { id: "locadora", nome: "Locadora", quadra: "2-1", ang: 393.75, cor: "#d42b21", texto: "#fff", cena: cenaLocadora },
  { id: "simulador", nome: "Simulador", quadra: "2-5", ang: 483.75, cor: "#1f63d6", texto: "#fff", cena: cenaSimulador },
  { id: "nexo", nome: "NEXO", quadra: "3-9", ang: 573.75, cor: "#b0368c", texto: "#fff", cena: cenaNexo },
  { id: "brasil", nome: "Brasil", quadra: "2-10", ang: 596.25, cor: "#0c1c33", texto: "#ffe39a", borda: "#b08a34", cena: cenaBrasil },
];
const AVENIDAS = [[0, "Avenida Java", 128], [4, "Avenida TypeScript", 70], [12, "Avenida CNEFE", 72]];

const limita = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mistura = (a, b, t) => a + (b - a) * t;
const suave = (t) => { t = limita(t); return t * t * (3 - 2 * t); };
const sorteio = (semente) => { const f = () => (semente = (semente * 16807) % 2147483647) / 2147483647; f(); f(); return f; };

// ── Geometria (calculada uma vez, em unidades do mapa) ──
function setor(p, r0, r1, a0, a1, b0, b1) {
  p.moveTo(r0 * Math.cos(a0), r0 * Math.sin(a0));
  p.arc(0, 0, r0, a0, a1);
  p.lineTo(r1 * Math.cos(b1), r1 * Math.sin(b1));
  p.arc(0, 0, r1, b1, b0, true);
  p.closePath();
}
const quadras = [];
ANEIS.forEach(([r0, r1], i) => {
  for (let k = 0; k < SETORES; k++) {
    const w = (k % 4 === 0 ? 26 : 13) / 2, w2 = ((k + 1) % 4 === 0 ? 26 : 13) / 2;
    const A = (k * TAU) / SETORES, B = ((k + 1) * TAU) / SETORES;
    const em = (r) => [A + w / r, B - w2 / r];
    const chave = `${i}-${k}`, rnd = sorteio(1 + i * 97 + k * 13);
    const meio = (A + B) / 2, rm = (r0 + r1) / 2;
    const q = {
      chave, meio, rm, x: rm * Math.cos(meio), y: rm * Math.sin(meio),
      raio: Math.hypot(r1 - r0, (B - A) * r1) / 2 + 4,
      projeto: PROJETOS.find((p) => p.quadra === chave), parque: PARQUES.has(chave),
      altura: 3 + rnd() * 6, contorno: new Path2D(), lotes: new Path2D(), predios: new Path2D(),
    };
    const [a, b] = em(r0), [c, d] = em(r1);
    setor(q.contorno, r0, r1, a, b, c, d);
    if (q.parque) {
      for (let t = 0; t < 11; t++) {
        const r = r0 + 11 + (r1 - r0 - 22) * rnd(), g = A + .08 + (B - A - .16) * rnd(), raio = 3.5 + rnd() * 4.5;
        q.predios.moveTo(r * Math.cos(g) + raio, r * Math.sin(g));
        q.predios.arc(r * Math.cos(g), r * Math.sin(g), raio, 0, TAU);
      }
    } else {
      const n = Math.max(2, Math.round(((B - A) * rm) / 24));
      const f = (r, t) => { const [p, s] = em(r); return p + ((s - p) * t) / n; };
      for (const [s0, s1, fora] of [[r0, rm, 0], [rm, r1, 1]]) for (let j = 0; j < n; j++) {
        setor(q.lotes, s0, s1, f(s0, j), f(s0, j + 1), f(s1, j), f(s1, j + 1));
        if (rnd() < .14) continue; // lote vago
        const rec = 3 + rnd() * 2, fundo = 6 + rnd() * 11;
        const p0 = fora ? s0 + fundo : s0 + rec, p1 = fora ? s1 - rec : s1 - fundo;
        const a0 = f(p0, j) + rec / p0, a1 = f(p0, j + 1) - rec / p0;
        if (p1 - p0 < 4 || a1 - a0 < 3 / p0) continue; // lote estreito demais, perto da praça
        setor(q.predios, p0, p1, a0, a1, f(p1, j) + rec / p1, f(p1, j + 1) - rec / p1);
      }
    }
    quadras.push(q);
  }
});
for (const p of PROJETOS) p.q = quadras.find((q) => q.chave === p.quadra);

// Carros que circulam pelas ruas em anel.
const carros = Array.from({ length: 26 }, (_, i) => {
  const rnd = sorteio(500 + i * 31), anel = 1 + Math.floor(rnd() * 6);
  const rua = (ANEIS[anel - 1][1] + ANEIS[anel][0]) / 2, sentido = i % 2 ? 1 : -1;
  return { r: rua + sentido * 3.2, ang: rnd() * TAU, v: (sentido * (9 + rnd() * 7)) / rua, cor: i % 5 };
});

// ── Estado ──
let W = 0, H = 0, dpr = 1, cores = {}, paradas = [], marcos = [];
let alvo = 0, s = 0, cam = null, sujo = true, rodando = 0, antes = 0, visivel = true, destaque = null;

function lerCores() {
  const e = getComputedStyle(document.documentElement), v = (n) => e.getPropertyValue(n).trim();
  cores = { chao: v("--chao"), lote: v("--lote"), linha: v("--linha"), tinta: v("--tinta"), tinta2: v("--tinta-2"), parque: v("--parque"), arvore: v("--arvore"), telhado: v("--telhado"), parede: v("--parede") };
}

function medir() {
  const r = palco.getBoundingClientRect();
  W = r.width; H = r.height; dpr = Math.min(devicePixelRatio || 1, 2);
  for (const c of [base, vivo]) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
  const topo = document.getElementById("topo"), texto = topo.querySelector(".abre").getBoundingClientRect(), tr = topo.getBoundingClientRect();
  const cel = estreito.matches, medida = document.createRange(); medida.selectNodeContents(topo.querySelector("h1"));
  const livre = W * .724 - medida.getBoundingClientRect().right; // o NEXO não pode encostar no título
  const aberta = cel
    ? { x: .5, y: (texto.bottom - tr.top + 24 + 326 * Math.max(.56, W / 700)) / H, z: Math.max(.56, W / 700) }
    : { x: .724, y: .5, z: Math.min(Math.max(W / 1360, H / 850), livre / 412, H / 640) };
  paradas = [{ ang: PROJETOS[0].ang, r: 0, rot: 0, ...aberta }];
  const artigos = PROJETOS.map((p) => document.getElementById(p.id));
  const ruas = document.getElementById("ruas");
  const direita = artigos[0].getBoundingClientRect().right;
  PROJETOS.forEach((p) => {
    const [r0, r1] = ANEIS[+p.quadra[0]], larg = (r1 * TAU) / SETORES, alt = r1 - r0 + 12;
    const foco = cel ? { x: .5, y: .31, z: Math.min((W * .86) / larg, (H * .4) / alt) }
      : { x: (direita + W) / 2 / W, y: .5, z: Math.min(((W - direita) * .86) / larg, (H * .66) / alt) };
    paradas.push({ ang: p.ang, r: p.q.rm, rot: -(p.ang - 270), ...foco });
  });
  paradas.push({ ang: 607.5, r: 0, rot: -360, x: cel ? .5 : (direita + W) / 2 / W, y: cel ? .3 : .53, z: cel ? W / 760 : Math.max((W - direita) / 860, .7) });
  marcos = [...artigos, ruas].map((a) => {
    const b = a.getBoundingClientRect();
    return { entra: b.top + scrollY - H * .62, sai: b.bottom + scrollY - H * .38, topo: b.top + scrollY };
  });
  // Quadras que ficariam embaixo do texto de abertura só aparecem quando ele sai.
  const c0 = camera(0), folga = 18 * c0.z;
  for (const q of quadras) {
    const p = naTela(c0, q.x, q.y), rr = q.raio * c0.z * .62;
    q.oculta = !q.projeto && p.x - rr < texto.right + folga && p.x + rr > texto.left - W && p.y + rr > texto.top - tr.top - folga && p.y - rr < texto.bottom - tr.top + folga;
  }
  sujo = true; rolar(); acorda();
}

function rolar() {
  const y = scrollY;
  let de = 0, i = 0;
  for (; i < marcos.length; i++) {
    const m = marcos[i];
    if (y < m.entra) { alvo = i + limita((y - de) / Math.max(1, m.entra - de)); break; }
    if (y <= m.sai) { alvo = i + 1; break; }
    de = m.sai;
  }
  if (i === marcos.length) alvo = marcos.length;
  marcarRota(Math.round(alvo));
  acorda();
}

// ── Câmera ──
const escala = () => Math.max(1, paradas[0].z); // tela grande já abre com o mapa maior
function camera(t) {
  if (reduzido.matches) t = Math.round(t);
  const i = Math.min(paradas.length - 2, Math.floor(t)), u = suave(t - i), a = paradas[i], b = paradas[i + 1];
  const ang = mistura(a.ang, b.ang, u) * RAD, r = mistura(a.r, b.r, u);
  const recuo = a.r && b.r ? Math.sin(Math.PI * u) * .85 : 0; // sobe um pouco entre duas quadras
  return { cx: r * Math.cos(ang), cy: r * Math.sin(ang), rot: mistura(a.rot, b.rot, u) * RAD, z: Math.exp(mistura(Math.log(a.z), Math.log(b.z), u) - recuo), ax: mistura(a.x, b.x, u) * W, ay: mistura(a.y, b.y, u) * H, s: t };
}
function naTela(c, x, y) {
  const dx = (x - c.cx) * c.z, dy = (y - c.cy) * c.z, co = Math.cos(c.rot), se = Math.sin(c.rot);
  return { x: dx * co - dy * se + c.ax, y: dx * se + dy * co + c.ay };
}
function noMapa(c, x, y) {
  const dx = (x - c.ax) / c.z, dy = (y - c.ay) / c.z, co = Math.cos(-c.rot), se = Math.sin(-c.rot);
  return { x: dx * co - dy * se + c.cx, y: dx * se + dy * co + c.cy };
}
function projetar(g, c) {
  const k = dpr * c.z, co = Math.cos(c.rot) * k, se = Math.sin(c.rot) * k;
  g.setTransform(co, se, -se, co, dpr * c.ax - (co * c.cx - se * c.cy), dpr * c.ay - (se * c.cx + co * c.cy));
}

// A obra acompanha o percurso: cada quadra é construída quando a câmera passa por ela.
function obra(q, t) {
  if (reduzido.matches) return 1;
  const i = Math.floor(t), marca = (n) => (n <= 0 ? 190 : n > PROJETOS.length ? 760 : PROJETOS[n - 1].ang + 48);
  const frente = mistura(marca(i), marca(i + 1), t - i);
  let ang = q.meio / RAD; while (ang < 236) ang += 360;
  return suave((frente - ang) / 34);
}

function desenharBase(c) {
  const g = cb;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = cores.chao; g.fillRect(0, 0, base.width, base.height);
  const lista = [];
  for (const q of quadras) {
    const p = naTela(c, q.x, q.y), r = q.raio * c.z + 40;
    if (p.x + r < 0 || p.x - r > W || p.y + r < 0 || p.y - r > H) continue;
    lista.push({ q, y: p.y, x: p.x });
  }
  lista.sort((a, b) => a.y - b.y);
  projetar(g, c);
  g.lineWidth = Math.max(1, Math.min(1.6, c.z * .6)) / c.z;
  const mostra = (q) => (q.oculta ? suave((c.s - .12) / .5) : 1);
  for (const { q } of lista) {
    g.globalAlpha = mostra(q); if (!g.globalAlpha) continue;
    if (q.projeto) {
      if (destaque && !destaque.has(q.projeto.id)) { g.fillStyle = cores.lote; g.fill(q.contorno); g.globalAlpha *= .3; }
      g.fillStyle = q.projeto.cor; g.fill(q.contorno);
      if (q.projeto.borda) { g.strokeStyle = q.projeto.borda; g.stroke(q.contorno); }
    } else if (q.parque) { g.fillStyle = cores.parque; g.fill(q.contorno); }
    else { g.fillStyle = cores.lote; g.fill(q.lotes); g.strokeStyle = cores.linha; g.stroke(q.lotes); }
  }
  // praça central
  g.globalAlpha = 1;
  for (const [r, cor] of [[46, cores.parque], [20, cores.chao], [9, cores.tinta]]) { g.fillStyle = cor; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); }
  // construções: o volume é o mesmo desenho empilhado para "cima" da tela
  const cimaX = -Math.sin(c.rot), cimaY = -Math.cos(c.rot);
  for (const { q } of lista) {
    if (q.projeto) continue;
    const o = q.parque ? 1 : obra(q, c.s); if (o <= 0) continue;
    const alt = (q.parque ? 2.4 : q.altura) * o, passos = q.parque ? 1 : Math.min(5, Math.max(2, Math.ceil(alt * c.z / 5)));
    g.save(); g.globalAlpha = mostra(q) * Math.min(1, o * 1.6);
    if (q.parque) { g.fillStyle = cores.arvore; g.fill(q.predios); }
    else {
      g.fillStyle = cores.parede; g.fill(q.predios);
      for (let i = 1; i <= passos; i++) {
        g.translate(cimaX * (alt / passos), cimaY * (alt / passos));
        g.fillStyle = i === passos ? cores.telhado : cores.parede; g.fill(q.predios);
      }
    }
    g.restore();
  }
  // avenidas: só com o mapa de frente
  const frente = limita(1 - Math.abs(Math.sin(c.rot / 2)) * 9) * limita((1.9 - c.z) * 2);
  if (frente > 0) {
    g.globalAlpha = frente; g.fillStyle = cores.tinta2; if ("fontStretch" in g) g.fontStretch = "normal"; g.font = "600 14px Archivo, sans-serif"; g.textBaseline = "middle"; g.textAlign = "left";
    try { g.letterSpacing = "1px"; } catch { /* sem suporte */ }
    for (const [k, nome, r] of AVENIDAS) { g.save(); g.rotate((k * TAU) / SETORES); g.fillText(nome, r, 1); g.restore(); }
    try { g.letterSpacing = "0px"; } catch { /* sem suporte */ }
  }
  // nomes dos projetos, sempre de pé
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.textAlign = "center"; g.textBaseline = "middle";
  if ("fontStretch" in g) g.fontStretch = "condensed";
  const nome = limita((1.7 - c.z / escala()) * 2.5);
  if (nome > 0) for (const p of PROJETOS) {
    const t = naTela(c, p.q.x, p.q.y);
    g.globalAlpha = nome * (destaque && !destaque.has(p.id) ? .45 : 1); g.fillStyle = destaque && !destaque.has(p.id) ? cores.tinta : p.texto;
    g.font = `800 ${(p.nome.length > 7 ? 18 : 22) * c.z}px Archivo, sans-serif`;
    g.fillText(p.nome, t.x, t.y + 1);
  }
  g.globalAlpha = 1;
}

// ── Cenas de cada quadra. Origem no centro da quadra, x para a direita, y para baixo. ──
const linha = (g, pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
function carro(g, x, y, ang, cor, esc = 1) {
  g.save(); g.translate(x, y); g.rotate(ang); g.scale(esc, esc);
  g.fillStyle = cor; g.beginPath(); g.roundRect(-6, -3, 12, 6, 1.8); g.fill();
  g.fillStyle = "rgba(16,30,34,.72)"; g.beginPath(); g.roundRect(.6, -2.3, 2.4, 4.6, .7); g.roundRect(-4.4, -2.1, 1.7, 4.2, .6); g.fill();
  g.restore();
}
function cenaCandeia(g, t) {
  g.strokeStyle = "rgba(16,49,44,.32)"; g.lineWidth = .7;
  linha(g, [[-60, 0], [60, 0]]);
  for (let x = -44; x <= 44; x += 22) linha(g, [[x * .88, 42], [x * 1.1, -42]]);
  const alvos = [[12, -14], [-29, 21], [30, 21], [-12, -14], [10, 21]], ciclo = 4.6;
  const n = Math.floor(t / ciclo), u = (t % ciclo) / ciclo, [x, y] = alvos[n % alvos.length];
  const acha = suave(u / .42), raio = mistura(40, 6, acha);
  g.fillStyle = "rgba(16,49,44,.12)"; g.strokeStyle = "#10312c"; g.lineWidth = .8;
  g.beginPath(); g.arc(x, y, raio, 0, TAU); g.fill(); g.stroke();
  const cai = limita((u - .3) / .16), py = y - 34 * (1 - cai * cai);
  if (cai > 0) {
    g.globalAlpha *= limita(cai * 3) * limita((1 - u) * 12);
    g.fillStyle = "#10312c"; g.beginPath(); g.moveTo(x, py); g.bezierCurveTo(x - 4, py - 6, x - 7, py - 9, x - 7, py - 13.5); g.arc(x, py - 13.5, 7, Math.PI, 0); g.bezierCurveTo(x + 7, py - 9, x + 4, py - 6, x, py); g.fill();
    g.fillStyle = "#ffcb05"; g.beginPath(); g.arc(x, py - 13.5, 2.6, 0, TAU); g.fill();
  }
}
function cenaLocadora(g, t) {
  g.strokeStyle = "rgba(255,255,255,.75)"; g.lineWidth = .8;
  for (let i = -3; i <= 3; i++) { linha(g, [[i * 14, -33], [i * 14, -15]]); linha(g, [[i * 14, 15], [i * 14, 33]]); }
  g.save(); g.setLineDash([5, 4]); g.strokeStyle = "rgba(255,255,255,.5)"; linha(g, [[-60, 0], [60, 0]]); g.restore();
  const frota = ["#fff", "#10212b", "#cfd8dc", "#2f7fe0", "#fff"];
  [[-35, -1], [-21, -1], [7, -1], [21, -1], [-35, 1], [-7, 1], [7, 1], [35, 1]].forEach(([x, l], i) => carro(g, x, l * 24, l < 0 ? Math.PI / 2 : -Math.PI / 2, frota[i % 5], 1.15));
  // um carro entra, estaciona na vaga livre e sai
  const u = (t % 9) / 9, vx = -7, vy = -24; let x, y, a;
  if (u < .3) { const k = suave(u / .3); x = mistura(-70, vx - 10, k); y = 4; a = 0; }
  else if (u < .42) { const k = suave((u - .3) / .12); a = -k * Math.PI / 2; x = vx - 10 + 10 * Math.sin(k * Math.PI / 2); y = mistura(4, vy, k * k); }
  else if (u < .66) { x = vx; y = vy; a = -Math.PI / 2; }
  else if (u < .78) { const k = suave((u - .66) / .12); a = -(1 - k) * Math.PI / 2; x = vx - 6 * k; y = mistura(vy, 4, k); }
  else { const k = (u - .78) / .22; x = mistura(vx - 6, 74, k * k); y = 4; a = 0; }
  carro(g, x, y, a, "#ffcb05", 1.15);
}
function cenaSimulador(g, t) {
  const L = 6, C = 4, w = 7.4, h = 7.4, v = 1.8, x0 = -46, x1 = 13, y0 = -26, total = L * C;
  const passo = (t * 5) % (total + 14), feitos = Math.min(total, Math.floor(passo / 4) * 4), u = suave((passo % 4) / 3);
  const cel = (x, n, cheia) => { const cx = x + (n % C) * (w + v), cy = y0 + Math.floor(n / C) * (h + v); g.fillStyle = cheia ? "#fff" : "rgba(255,255,255,.2)"; g.fillRect(cx, cy, w, h); return [cx, cy]; };
  for (let n = 0; n < total; n++) { cel(x0, n, true); cel(x1, n, n < feitos); }
  g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = 1; linha(g, [[-7, -29], [-7, 29]]); linha(g, [[8.5, -29], [8.5, 29]]);
  if (feitos < total) for (let n = feitos; n < feitos + 4; n++) {
    const cy = y0 + Math.floor(n / C) * (h + v), dx = (n % C) * (w + v);
    g.fillStyle = "#ffcb05"; g.fillRect(mistura(x0 + dx, x1 + dx, u), cy, w, h);
  }
}
function cenaNexo(g, t) {
  g.fillStyle = "rgba(255,255,255,.16)";
  const casas = [[-50, 20], [-30, -20], [-8, 18], [14, -21], [32, 17], [54, -18]];
  for (const [x, y] of casas) g.fillRect(x - 8, y - 8, 16, 16);
  const caminho = [[-72, 0], [-50, 0], [-50, 10], [-50, 0], [-30, 0], [-30, -10], [-30, 0], [-8, 0], [-8, 9], [-8, 0], [14, 0], [14, -11], [14, 0], [32, 0], [32, 8], [32, 0], [54, 0], [54, -9]];
  let total = 0; const trecho = caminho.slice(1).map((p, i) => { const d = Math.hypot(p[0] - caminho[i][0], p[1] - caminho[i][1]); total += d; return d; });
  let falta = Math.min(total, ((t % 9.5) / 7.5) * total), visitas = 0; const pts = [caminho[0]];
  for (let i = 0; i < trecho.length && falta > 0; i++) {
    const k = Math.min(1, falta / trecho[i]), a = caminho[i], b = caminho[i + 1];
    pts.push([mistura(a[0], b[0], k), mistura(a[1], b[1], k)]); falta -= trecho[i];
    if (k === 1 && i % 3 === 1) visitas++;
  }
  g.strokeStyle = "#fff"; g.lineWidth = 1.6; g.lineJoin = "round"; g.lineCap = "round"; linha(g, pts);
  casas.forEach(([x, y], i) => { if (i >= visitas) return; g.fillStyle = "#fff"; g.fillRect(x - 8, y - 8, 16, 16); g.strokeStyle = "#b0368c"; g.lineWidth = 2; linha(g, [[x - 4, y], [x - 1, y + 3.4], [x + 4.4, y - 3.6]]); });
  const [px, py] = pts[pts.length - 1]; g.fillStyle = "#ffcb05"; g.beginPath(); g.arc(px, py, 3, 0, TAU); g.fill();
}

const RAMPA = ["#4f452f", "#7d6430", "#b08a34", "#e0b23c", "#ffe39a"];
function cenaBrasil(g, t) {
  // alterna entre duas perguntas do painel: obras e endereços sem número
  const ciclo = 5, n = Math.floor(t / ciclo), u = suave(((t % ciclo) / ciclo - .7) / .3), lado = 68, opaco = g.globalAlpha;
  for (const p of PONTOS) {
    const x = (p.x - .5) * lado, y = (p.y - .5) * lado, r = .32 + p.t * .13;
    for (const [q, a] of [[n % 2, 1], [(n + 1) % 2, u]]) {
      if (!a) continue;
      g.globalAlpha = opaco * a; g.fillStyle = RAMPA[p.faixas[q]]; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
    }
  }
}

function desenharVivo(c, t) {
  const g = cv;
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, vivo.width, vivo.height);
  projetar(g, c);
  const nas = limita(c.s * 2.5), tons = [cores.tinta, "#d42b21", "#1f63d6", "#ffcb05", cores.tinta2];
  if (nas > 0) for (const k of carros) {
    const a = k.ang + k.v * t, x = k.r * Math.cos(a), y = k.r * Math.sin(a), p = naTela(c, x, y);
    if (p.x < -20 || p.x > W + 20 || p.y < -20 || p.y > H + 20) continue;
    g.globalAlpha = nas; carro(g, x, y, a + (k.v > 0 ? 1 : -1) * Math.PI / 2, tons[k.cor], .62);
  }
  const perto = limita((c.z / escala() - 1.3) / .5);
  if (perto > 0) for (const p of PROJETOS) {
    const q = p.q, m = naTela(c, q.x, q.y), r = q.raio * c.z;
    if (m.x + r < 0 || m.x - r > W || m.y + r < 0 || m.y - r > H) continue;
    g.save(); g.clip(q.contorno); g.globalAlpha = perto;
    g.translate(q.x, q.y); g.rotate(q.meio + Math.PI / 2);
    const e = p.id === "simulador" ? .86 : 1; g.scale(e, e);
    p.cena(g, t); g.restore();
  }
  g.globalAlpha = 1;
}

// ── Laço ──
const relogio0 = performance.now();
function quadro(agora) {
  rodando = 0;
  if (!visivel || !W) { antes = 0; return; }
  const dt = antes ? Math.min(64, agora - antes) : 16; antes = agora;
  if (reduzido.matches) s = Math.round(alvo);
  else { s += (alvo - s) * (1 - Math.exp(-dt / 120)); if (Math.abs(alvo - s) < .0004) s = alvo; }
  if (sujo || !cam || cam.s !== s) { cam = camera(s); desenharBase(cam); sujo = false; }
  desenharVivo(cam, reduzido.matches ? 3.1 : (agora - relogio0) / 1000);
  if (!reduzido.matches) acorda();
}
function acorda() { if (!rodando) rodando = requestAnimationFrame(quadro); }

// ── Rota: onde a pessoa está no percurso ──
const elos = [...document.querySelectorAll("#rota a")];
let atual = -1;
function marcarRota(i) {
  if (i === atual) return; atual = i;
  elos.forEach((a, j) => (j === i ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
}
const altoDe = (i) => (i === 0 ? 0 : marcos[i - 1].topo - (estreito.matches ? innerHeight - H + H * .56 : H * .16));
function irPara(i) { scrollTo({ top: altoDe(i), behavior: reduzido.matches ? "instant" : "smooth" }); }
document.addEventListener("click", (e) => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  const i = ["topo", ...PROJETOS.map((p) => p.id), "ruas"].indexOf(a.getAttribute("href").slice(1));
  if (i < 0) return;
  e.preventDefault(); irPara(i); history.replaceState(null, "", i ? a.getAttribute("href") : location.pathname);
  const alvoEl = document.getElementById(["topo", ...PROJETOS.map((p) => p.id), "ruas"][i]);
  alvoEl.focus({ preventScroll: true });
});

// Clique na quadra do projeto leva até ele.
const projetoEm = (e) => {
  if (!cam) return null;
  const r = palco.getBoundingClientRect(), p = noMapa(cam, e.clientX - r.left, e.clientY - r.top);
  cb.save(); cb.setTransform(1, 0, 0, 1, 0, 0);
  const achado = PROJETOS.findIndex((x) => cb.isPointInPath(x.q.contorno, p.x, p.y)); cb.restore();
  return achado;
};
palco.addEventListener("pointermove", (e) => { palco.style.cursor = projetoEm(e) >= 0 ? "pointer" : ""; });
palco.addEventListener("click", (e) => { const i = projetoEm(e); if (i >= 0) irPara(i + 1); });

// ── Passeio automático: rola a página sozinho; qualquer gesto interrompe. ──
const botao = document.getElementById("passeio");
let passeio = 0;
function parar() { if (!passeio) return; cancelAnimationFrame(passeio); passeio = 0; botao.setAttribute("aria-pressed", "false"); botao.textContent = "Passeio automático"; }
function passear() {
  let i = Math.min(PROJETOS.length + 1, Math.max(1, Math.round(alvo) + 1)); if (scrollY < 10 || i > PROJETOS.length) i = 1;
  let de = scrollY, inicio = 0;
  botao.setAttribute("aria-pressed", "true"); botao.textContent = "Parar o passeio";
  const VIAGEM = 3200, PAUSA = 4200;
  const passo = (agora) => {
    if (!inicio) inicio = agora;
    const t = agora - inicio;
    if (t <= VIAGEM + 50) scrollTo({ top: mistura(de, altoDe(i), suave(t / VIAGEM)), behavior: "instant" });
    else if (t > VIAGEM + PAUSA) { if (++i > PROJETOS.length + 1) { passeio = 1; parar(); return; } de = scrollY; inicio = agora; }
    passeio = requestAnimationFrame(passo);
  };
  passeio = requestAnimationFrame(passo);
}
botao.addEventListener("click", () => (passeio ? parar() : passear()));
for (const ev of ["wheel", "touchstart", "keydown", "pointerdown"]) addEventListener(ev, (e) => { if (passeio && !botao.contains(e.target)) parar(); }, { passive: true });
const semMovimento = () => { botao.hidden = reduzido.matches; parar(); sujo = true; acorda(); };
reduzido.addEventListener("change", semMovimento); semMovimento();

// ── Índice de ruas: passar por uma tecnologia acende os projetos que a usam. ──
const indice = document.querySelector(".indice");
const acende = (li) => { destaque = li ? new Set(li.dataset.em.split(" ")) : null; sujo = true; acorda(); };
for (const ev of ["pointerover", "focusin"]) indice.addEventListener(ev, (e) => acende(e.target.closest("li[data-em]")));
for (const ev of ["pointerleave", "focusout"]) indice.addEventListener(ev, () => acende(null));

// ── Antes e depois da Locadora ──
const comp = document.querySelector(".compara");
comp.querySelector("input").addEventListener("input", (e) => comp.style.setProperty("--p", e.target.value + "%"));

// ── Simulador: mede CPU × DMA de verdade, no navegador de quem visita ──
new IntersectionObserver(async (es, io) => {
  if (!es.some((e) => e.isIntersecting)) return; io.disconnect();
  const el = (id) => document.getElementById(id);
  try {
    const [{ assemble }, { Machine }, { PROGRAMS }] = await Promise.all(["assembler", "machine", "programs"].map((m) => import(`../../lab/cpu/js/core/${m}.js`)));
    const roda = (fonte) => { const m = new Machine(); m.load(assemble(fonte)); m.run(200000); return m.cycle; };
    const d = roda(PROGRAMS.dma.source(256)), c = roda(PROGRAMS.cpucopy.source(256)), n = (v) => v.toLocaleString("pt-BR");
    el("lab-speed").textContent = (c / d).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + "×";
    el("lab-cpu-v").textContent = n(c) + " ciclos"; el("lab-dma-v").textContent = n(d) + " ciclos";
    el("lab-dma").style.setProperty("--v", (d / c).toFixed(3));
    el("lab-live").hidden = false;
  } catch { /* sem a medição, o painel continua completo só com o texto */ }
}, { rootMargin: "400px" }).observe(document.getElementById("simulador"));

// ── Partida ──
new IntersectionObserver((es) => { visivel = es[es.length - 1].isIntersecting; if (visivel) acorda(); }).observe(palco);
addEventListener("scroll", rolar, { passive: true });
new ResizeObserver(medir).observe(document.getElementById("percurso"));
addEventListener("resize", medir);
document.addEventListener("themechange", () => { lerCores(); sujo = true; acorda(); });
lerCores(); medir();
// Endereços da página antiga continuam valendo (as demos e o simulador apontam para eles).
const antigos = { projetos: 1, "p-candeia": 1, "p-loc": 2, laboratorio: 3, "p-nexo": 4, stack: 6 };
const chegada = antigos[location.hash.slice(1)];
if (chegada) { scrollTo({ top: altoDe(chegada), behavior: "instant" }); rolar(); }
s = alvo;
document.fonts.load("800 20px Archivo").then(medir); // a largura do título muda com a fonte
