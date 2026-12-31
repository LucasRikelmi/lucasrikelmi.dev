// Ordem e duração das cenas. A posição da rolagem vira um número, e pintar() desenha aquele instante
import { benignoCena } from "./benigno.js";
import { luzesDoBrasil } from "./brasil.js";
import { ABERTURA_CANDEIA, candeiaCena, descidaAteARua, mostraPasso } from "./candeia.js";
import { mapaCapa, pastaDeProjetos } from "./capa.js";
import { carro, contrato, locadoraCena, medeContrato, medidasContrato } from "./locadora.js";
import { medeMapa } from "./mapa.js";
import { avancoDoVoo, cartaAoLonge, nexoCena, vooDaCarta } from "./nexo.js";
import { simuladorCena } from "./simulador.js";
import { MESAS, comTinta, corDaSombra, misturaCor } from "../nucleo/cores.js";
import { retangulo } from "../nucleo/desenho.js";
import { PI, acelera, freia, mistura, suave, trecho } from "../nucleo/numeros.js";
import {
  altura,
  ctx,
  defineAlvos,
  densidade,
  estreito,
  largura,
  semMovimento,
  tema,
} from "../nucleo/palco.js";

// l: duração em unidades de rolagem; o início (i) de cada cena é calculado logo abaixo
export const CENAS = [
  {
    id: "topo",
    l: 0.7,
  },
  {
    id: "candeia",
    l: 5.4,
  },
  {
    id: "locadora",
    l: 4.8,
  },
  {
    id: "simulador",
    l: 3.6,
  },
  {
    id: "benigno",
    l: 3.1,
  },
  {
    id: "nexo",
    l: 5.2,
  },
  {
    id: "brasil",
    l: 4.05,
  },
];

export const mesaDe = (i) => MESAS[tema][i];

export const claroDe = (i) => tema == "light" && i != 6;

export const TRANSICAO = 0.7;

{
  let a = 0;
  CENAS.forEach((c) => {
    c.i = a;
    a += c.l + TRANSICAO;
  });
}

export const TOTAL = CENAS.at(-1).i + CENAS.at(-1).l;

export const corMesa = (G) => {
  let i = 0;
  while (i < CENAS.length - 1 && G >= CENAS[i + 1].i) i++;
  const c = CENAS[i],
    n = CENAS[i + 1],
    v = n ? trecho(G - c.i, c.l, c.l + TRANSICAO) : 0,
    w = suave(trecho(v, 0.2, 0.8));
  return {
    i,
    v,
    t: G - c.i,
    mesa: w > 0 ? misturaCor(mesaDe(i), mesaDe(i + 1), w) : mesaDe(i),
    claro: claroDe(w > 0.5 ? i + 1 : i),
  };
};

// inclinação da câmera durante a descida ao endereço
export let queda = 0;

// um quadro parado de cada cena, sem transição
export const quadroParado = (i, t) =>
  i == 0
    ? (pastaDeProjetos(0), mapaCapa(0))
    : [
        0,
        candeiaCena,
        locadoraCena,
        simuladorCena,
        benignoCena,
        nexoCena,
        (x) =>
          luzesDoBrasil(x, {
            origem: vooDaCarta(1),
          }),
      ][i](t);

export function pintar(G) {
  medeMapa();
  defineAlvos([]);
  ctx.setTransform(densidade, 0, 0, densidade, 0, 0);
  ctx.globalAlpha = 1;
  queda = 0;
  const { i, v, t, mesa } = corMesa(G),
    c = CENAS[i];
  retangulo(0, 0, largura, altura, mesa);
  if (!semMovimento) mostraPasso(i == 1 && v < 0.06 ? t - ABERTURA_CANDEIA : null);
  if (i == 0) {
    const k = trecho(t, 0.1, c.l + TRANSICAO * 0.9),
      cai = trecho(k, 0.02, 0.3);
    pastaDeProjetos(acelera(k) * 1.05, cai);
    mapaCapa(k, cai);
  } else if (i == 1) {
    if (v <= 0) {
      candeiaCena(t);
      queda = Math.pow(Math.sin(trecho(t - ABERTURA_CANDEIA, 2.3, 3.4) * PI), 1.2);
    } else {
      // o mapa encolhe até o tamanho de uma folha e vira: o verso é o contrato
      medeContrato();
      const sh = suave(trecho(v, 0, 0.32)),
        co = Math.cos(suave(trecho(v, 0.26, 0.84)) * PI),
        jw = mistura(largura, 300 * medidasContrato.s, sh),
        jh = mistura(altura, 400 * medidasContrato.s, sh),
        f = Math.max(0.004, Math.abs(co)),
        al = 6 + 22 * (1 - f);
      retangulo(
        largura / 2 - (jw * f) / 2 + al * sh,
        altura / 2 - jh / 2 + al * 1.5 * sh,
        jw * f,
        jh,
        corDaSombra(),
      );
      ctx.save();
      ctx.translate(largura / 2, altura / 2);
      ctx.transform(f, (co > 0 ? -1 : 1) * (1 - f) * 0.2, 0, 1, 0, 0);
      if (co > 0) {
        ctx.beginPath();
        ctx.rect(-jw / 2, -jh / 2, jw, jh);
        ctx.clip();
        ctx.translate(-largura / 2, -altura / 2);
        descidaAteARua(4.3);
        ctx.translate(largura / 2, altura / 2);
        retangulo(-jw / 2, -jh / 2, jw, jh, `rgba(20,10,40,${0.4 * (1 - f)})`);
      } else
        comTinta("locadora", () => {
          contrato(
            {
              x: 0,
              y: 0,
              s: medidasContrato.s,
              sombra: 0,
            },
            0,
            false,
          );
          retangulo(-jw / 2, -jh / 2, jw, jh, `rgba(20,10,40,${0.4 * (1 - f)})`);
        });
      ctx.restore();
    }
    medeContrato();
    const a = trecho(t, c.l - 0.32, c.l + TRANSICAO * 0.12),
      b = suave(trecho(v, 0.2, 0.95));
    if (a > 0) {
      const y1 = altura * (estreito ? 0.56 : 0.53) + 7,
        x = mistura(-largura * 0.12, largura / 2, freia(a)),
        s = mistura(estreito ? 0.22 : 0.34, medidasContrato.s * 1.04, b) * (1 + 0.5 * Math.sin(b * PI)),
        y = mistura(y1, medidasContrato.cy - 12 * medidasContrato.s, b);
      carro(x, y, s, 0, trecho(b, 0.8, 1));
    }
  } else if (i == 2) {
    const e = suave(v);
    if (v > 0)
      simuladorCena(0, {
        dy: (1 - e) * altura * 1.02,
      });
    locadoraCena(t, {
      dy: -e * altura * 1.02,
    });
  } else if (i == 3) {
    const e = suave(v);
    if (v > 0)
      benignoCena(0, {
        dy: (1 - e) * altura * 1.05,
      });
    simuladorCena(t, {
      dy: -e * altura * 1.05,
    });
  } else if (i == 4) {
    const e = freia(v);
    benignoCena(t, {
      dx: -acelera(v) * largura * 1.2,
    });
    if (v > 0)
      nexoCena(0, {
        dx: (1 - e) * largura * 1.15,
      });
  } else if (i == 5) {
    if (avancoDoVoo(t) <= 0) nexoCena(t);
    else if (avancoDoVoo(t) < 1) cartaAoLonge(t);
    else
      luzesDoBrasil(-TRANSICAO + v * TRANSICAO, {
        origem: vooDaCarta(1),
      });
  } else
    luzesDoBrasil(t, {
      origem: vooDaCarta(1),
    });
  if (tema == "candeia") chama(i == 6 ? 1 : i == 5 ? trecho(v, 0, 0.6) : 0);
}

// luz de candeia: tudo no palco amarela, e o que está longe da chama escurece
export const luz = {
  x: 0.5,
  y: 0.45,
  ax: 0.5,
  ay: 0.45,
  f: 1,
};

export function chama(solta) {
  ctx.save();
  ctx.globalCompositeOperation = "multiply";
  retangulo(0, 0, largura, altura, misturaCor("#ffd9a0", "#ffe9c8", solta));
  const r = Math.max(largura, altura) * 0.78 * luz.f,
    q = ctx.createRadialGradient(
      luz.x * largura,
      luz.y * altura,
      r * 0.1,
      luz.x * largura,
      luz.y * altura,
      r,
    );
  q.addColorStop(0, "#ffffff");
  q.addColorStop(0.4, misturaCor("#efd3ad", "#ffffff", solta));
  q.addColorStop(1, misturaCor("#7d5833", "#ffffff", solta));
  retangulo(0, 0, largura, altura, q);
  ctx.restore();
}
