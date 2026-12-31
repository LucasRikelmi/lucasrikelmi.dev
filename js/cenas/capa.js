// Primeira tela: a pasta com um papel de cada projeto
import { checkin } from "./benigno.js";
import { faixaDeObra } from "./brasil.js";
import { carro, contrato } from "./locadora.js";
import { FOLHA, escalaMapa, mapaDobrado, medeMapa } from "./mapa.js";
import { cartaParada } from "./nexo.js";
import { TINTAS, comTinta, corDaSombra, misturaCor } from "../nucleo/cores.js";
import { TOTAL_MUNICIPIOS, contornoBrasil, pontosMunicipios } from "../nucleo/dados.js";
import { emCache, etiqueta, folhaDePapel, manuscrito, retangulo, texto } from "../nucleo/desenho.js";
import { acelera, mistura, suave } from "../nucleo/numeros.js";
import { ELEVACAO, altura, ctx, estreito, largura, registraAlvo, tema } from "../nucleo/palco.js";

const medEF = () =>
  Math.min(
    estreito ? 1.8 : 1.5,
    (largura * 0.62) / (FOLHA.w / 3) / escalaMapa,
    (altura * 0.92) / (FOLHA.h / 2) / escalaMapa,
  );

function penteDeMemoria(x, y, s, r) {
  folhaDePapel(
    168,
    52,
    {
      x,
      y,
      s,
      r,
      alto: 4,
      cor: "#1f6b52",
    },
    () => {
      for (let i = 0; i < 5; i++) retangulo(9 + i * 31, 9, 25, 24, "#0d241f", 2);
      for (let i = 0; i < 24; i++) retangulo(6 + i * 6.6, 44, 4, 8, TINTAS.sol);
    },
  );
}

// queda: 0 com o carro no bilhete do Candeia, 1 com ele já no formulário do Benigno
export function pastaDeProjetos(k, queda = 0) {
  medeMapa();
  const u = Math.min(largura * (estreito ? 1 : 0.92), altura * 0.83),
    q = u / 390;
  const f = (x, y) => [largura / 2 + x * q, altura / 2 + y * q];
  const vai = (x, y, d) => {
    const [a, b] = f(x, y),
      n = Math.hypot(x, y) || 1;
    return estreito
      ? {
          x: a + (x / n) * k * largura * 1.1 * d,
          y: b + (y / n) * k * altura * 1.1 * d,
        }
      : {
          x: a + (x > 0 ? (x / n) * k * largura * 1.1 * d : 0),
          y: b + (y > 0 ? 1 : -1) * k * altura * (x > 0 ? 0.6 : 1.15) * d,
        };
  };
  const g0 = acelera(k);
  const sobe = (n) => (k < 0.05 ? ELEVACAO[n] || 0 : 0),
    ob = (n, x, y, d, w, h, s, r, fn, ex, ey, rot) => {
      const p = vai(x, y, d),
        e = sobe(n);
      p.y -= e * 9 * q;
      fn({
        x: p.x,
        y: p.y,
        s: s * q * (1 + e * 0.05),
        r: r * (1 - e * 0.45) + (x < 0 ? -g0 : g0),
        alto: 4 + e * 12,
      });
      if (k < 0.05) {
        registraAlvo(n, p.x, p.y, w * s * q, h * s * q, r, n);
        etiqueta(rot, p.x + ex * q, p.y + ey * q, q * (1 + e * 0.12), r * 0.5);
      }
    };
  // a pasta
  {
    const y0 = k * altura * 1.3;
    ctx.save();
    ctx.translate(largura / 2, altura / 2 + y0);
    ctx.scale(q, q);
    ctx.rotate(-0.015);
    const c1 = tema == "candeia" ? "#7a4308" : TINTAS.roxo,
      c2 = misturaCor(tema == "candeia" ? "#7a4308" : "#6436cc", "#0a0518", 0.35);
    ctx.beginPath();
    ctx.moveTo(-176, -196);
    ctx.lineTo(-176, -228);
    ctx.lineTo(-40, -228);
    ctx.lineTo(-24, -206);
    ctx.lineTo(176, -206);
    ctx.lineTo(176, 214);
    ctx.lineTo(-176, 214);
    ctx.closePath();
    ctx.save();
    ctx.translate(6, 9);
    ctx.fillStyle = corDaSombra();
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = c1;
    ctx.fill();
    retangulo(-176, -196, 352, 2, c2);
    texto("Projetos", -164, -203, 25, {
      p: 900,
      e: "condensed",
      c: "#fff",
    });
    manuscrito("toque em um papel", 172, -212, 24, tema == "light" ? TINTAS.tinta : "#fdfcff", "right");
    ctx.restore();
  }
  ob("nexo", -104, -82, 1, 300, 380, 0.56, -0.17, (p) => cartaParada(p), -30, -92, "NEXO");
  ob(
    "brasil",
    112,
    -90,
    1,
    300,
    300,
    0.56,
    0.14,
    (p) =>
      folhaDePapel(
        300,
        300,
        {
          ...p,
          cor: TINTAS.noite,
        },
        () =>
          emCache("br", 300, 300, 0.62 * q, () => {
            const e = 7,
              ox = 150 + 54.3 * 0.97 * e,
              oy = 150 - 14.2 * e;
            ctx.save();
            ctx.translate(ox, oy);
            ctx.scale(e, e);
            ctx.strokeStyle = "#7f5bd6";
            ctx.lineWidth = 1.4 / e;
            ctx.stroke(contornoBrasil);
            ctx.restore();
            ctx.beginPath();
            for (let i = 0; i < TOTAL_MUNICIPIOS; i++) {
              const r = [0.5, 0.8, 1.2, 1.7][faixaDeObra[i]],
                x = ox + pontosMunicipios[i][0] * e,
                y = oy + pontosMunicipios[i][1] * e;
              if (x > 294) continue;
              ctx.moveTo(x + r, y);
              ctx.arc(x, y, r, 0, 7);
            }
            ctx.fillStyle = TINTAS.sol;
            ctx.fill();
          }),
      ),
    24,
    -74,
    "Brasil em pontos",
  );
  ob(
    "benigno",
    -108,
    92,
    1,
    300,
    372,
    0.5,
    0.11,
    (p) => comTinta("benigno", () => checkin(p, 1, 1)),
    -34,
    86,
    "Benigno",
  );
  ob(
    "locadora",
    108,
    92,
    1,
    300,
    400,
    0.5,
    -0.1,
    (p) => comTinta("locadora", () => contrato(p, 1)),
    40,
    -104,
    "Locadora",
  );
  ob(
    "simulador",
    4,
    184,
    1.1,
    168,
    52,
    0.86,
    0.05,
    (p) => penteDeMemoria(p.x, p.y, p.s, p.r),
    0,
    -24,
    "Simulador",
  );
  // onde o carro cai: as linhas vazias do formulário, que o leva junto quando sai de cena
  {
    const p = vai(-108, 92, 1),
      r = 0.11 - g0,
      x = 14 * q,
      y = 62 * q;
    pouso = {
      x: p.x + x * Math.cos(r) - y * Math.sin(r),
      y: p.y + x * Math.sin(r) + y * Math.cos(r),
      s: 0.23 * q,
      r,
    };
    if (queda >= 1) carro(pouso.x, pouso.y, pouso.s, pouso.r);
  }
}

let pouso;

export function mapaCapa(k, queda = 0, z = suave(k)) {
  const e = k > 0 ? 0 : ELEVACAO.candeia || 0,
    q = Math.min(largura * (estreito ? 1 : 0.92), altura * 0.83) / 390,
    pz = escalaMapa * medEF() * mistura(0.52, 1, z);
  mapaDobrado(
    largura / 2,
    altura / 2 + mistura(-6 * q, 0, z) - e * 8 * q,
    pz * (1 + e * 0.05),
    0,
    0,
    0,
    mistura(0.045, -0.035, z),
    mistura(4, 6, z) + e * 10,
  );
  if (k < 0.05) {
    registraAlvo(
      "candeia",
      largura / 2,
      altura / 2 - 6 * q,
      (FOLHA.w * pz) / 3,
      (FOLHA.h * pz) / 2,
      0.045,
      "candeia",
    );
    etiqueta(
      "Candeia",
      largura / 2 + 4 * q,
      altura / 2 - 6 * q + (FOLHA.h * pz) / 4 - 4 * q,
      q * (1 + e * 0.12),
      0.02,
    );
  }
  if (queda < 1) {
    // o canto em branco do bilhete. Quando a folha começa a abrir, o carro escorrega e cai
    const w = (FOLHA.w * pz) / 3,
      h = (FOLHA.h * pz) / 2,
      s = (1 + e * 0.05) * w,
      x = -0.23 * s,
      y = 0.2 * h * (1 + e * 0.05),
      v = suave(queda),
      salto = Math.sin(queda * Math.PI);
    carro(
      mistura(largura / 2 + x - 0.045 * y, pouso.x, v),
      mistura(altura / 2 - 6 * q - e * 8 * q + y + 0.045 * x, pouso.y, queda * queda) - salto * 10 * q,
      mistura((0.42 * s) / 200, pouso.s, v) * (1 + 0.35 * salto),
      mistura(0.045, pouso.r, v) - 0.55 * salto,
    );
  }
}
