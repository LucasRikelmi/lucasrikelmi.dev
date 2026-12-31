// Gera imagens/compartilhar.png com os mesmos desenhos do site.
// Uso, com o servidor ligado em localhost:8000: node ferramentas/compartilhar.js
import { chromium } from "@playwright/test";

const navegador = await chromium.launch();
const pagina = await navegador.newPage({ viewport: { width: 1200, height: 630 } });
await pagina.addInitScript(() => localStorage.setItem("tema", "dark"));
await pagina.goto("http://localhost:8000/");
await pagina.evaluate(async () => {
  const pega = (arquivo) => import(new URL(arquivo, document.baseURI));
  await document.fonts.ready;
  const palco = await pega("js/nucleo/palco.js");
  const { retangulo, texto, folhaDePapel } = await pega("js/nucleo/desenho.js");
  const { TINTAS, comTinta } = await pega("js/nucleo/cores.js");
  const { contrato, carro } = await pega("js/cenas/locadora.js");
  const { checkin } = await pega("js/cenas/benigno.js");
  const { faixaDeObra } = await pega("js/cenas/brasil.js");
  const dados = await pega("js/nucleo/dados.js");

  const lona = document.createElement("canvas");
  lona.width = 1200;
  lona.height = 630;
  lona.style.cssText = "position:fixed;inset:0;z-index:99";
  document.body.append(lona);
  await new Promise((r) => setTimeout(r, 300));
  const ctx = lona.getContext("2d");
  palco.definePalco(1200, 630, false, 1);
  palco.defineCtx(ctx);
  retangulo(0, 0, 1200, 630, TINTAS.roxo);

  comTinta("benigno", () => checkin({ x: 1160, y: 520, s: 1.05, r: 0.13, alto: 9 }, 1, 1));
  folhaDePapel(300, 300, { x: 585, y: 494, s: 0.97, r: -0.09, alto: 9, cor: TINTAS.noite }, () => {
    const e = 7,
      ox = 150 + 54.3 * 0.97 * e,
      oy = 150 - 14.2 * e;
    ctx.beginPath();
    for (let i = 0; i < dados.TOTAL_MUNICIPIOS; i++) {
      const r = [0.6, 0.9, 1.3, 1.8][faixaDeObra[i]],
        x = ox + dados.pontosMunicipios[i][0] * e,
        y = oy + dados.pontosMunicipios[i][1] * e;
      if (x > 294) continue;
      ctx.moveTo(x + r, y);
      ctx.arc(x, y, r, 0, 7);
    }
    ctx.fillStyle = TINTAS.sol;
    ctx.fill();
  });
  comTinta("locadora", () => contrato({ x: 912, y: 520, s: 1.08, r: 0.035, alto: 12 }, 1, false));
  carro(920, 508, 1.3, -0.12);

  const titulo = { p: 900, e: "extra-condensed", c: "#fdfcff" };
  texto("Eu tiro sistemas", 54, 176, 158, titulo);
  texto("do papel.", 54, 324, 158, titulo);
  texto("Lucas Rikelmi", 58, 530, 38, { p: 800, e: "condensed", c: "#fdfcff" });
  texto("lucasrikelmi.dev", 58, 574, 27, { p: 600, c: "#fdfcff" });
});
await pagina.screenshot({ path: "imagens/compartilhar.png" });
await navegador.close();
