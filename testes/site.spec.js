import { test, expect } from "@playwright/test";

let erros;
test.beforeEach(async ({ page }) => {
  erros = [];
  page.on("pageerror", (e) => erros.push(e.message));
  page.on("response", (r) => r.status() >= 400 && erros.push(`${r.status()} ${r.url()}`));
});
test.afterEach(() => expect(erros).toEqual([]));

const vaiParaCena = (page, ponto) =>
  page.evaluate(async (ponto) => {
    const { filme, pixelsPorPasso } = await import(new URL("js/interface/rolagem.js", document.baseURI));
    scrollTo(0, filme.offsetTop + ponto * pixelsPorPasso());
  }, ponto);

const abre = async (page, tema = "dark") => {
  await page.addInitScript((t) => localStorage.setItem("tema", t), tema);
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
};

for (const tema of ["dark", "light", "candeia"])
  test(`percorre todas as cenas no tema ${tema}`, async ({ page }) => {
    await abre(page, tema);
    const total = await page.evaluate(
      async () => (await import(new URL("js/cenas/roteiro.js", document.baseURI))).TOTAL,
    );
    for (let p = 0; p <= total; p += 1.5) {
      await vaiParaCena(page, p);
      await page.waitForTimeout(40);
    }
    await vaiParaCena(page, total);
    await expect(page.locator("article.on")).toContainText("quantas portas");
  });

test("a página não transborda na largura", async ({ page }) => {
  await abre(page);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});

test("todo link interno e todo arquivo apontado existem", async ({ page, request }) => {
  await abre(page);
  const quebrados = await page.evaluate(() =>
    [...document.querySelectorAll('a[href^="#"]')]
      .map((a) => a.hash.slice(1))
      .filter((id) => !document.getElementById(id)),
  );
  expect(quebrados).toEqual([]);
  for (const f of ["curriculo/Curriculo_Lucas_Rikelmi.pdf", "curriculo/Curriculo_Lucas_Rikelmi_EN.pdf"])
    expect((await request.get(f)).status()).toBe(200);
});

for (const projeto of ["candeia", "locadora", "simulador", "benigno", "nexo", "brasil"])
  test(`a lista leva ao projeto ${projeto}`, async ({ page }) => {
    await abre(page);
    await page.locator(`.lista6 a[href="#${projeto}"]`).click();
    await expect(page.locator("article.on")).toHaveAttribute("data-c", projeto);
  });

test("o PDF acompanha o idioma da folha", async ({ page }) => {
  await abre(page);
  const pdf = page.locator("a.pdf");
  await expect(pdf).toHaveAttribute("href", /Rikelmi\.pdf$/);
  await page.getByRole("button", { name: "English" }).click();
  await expect(pdf).toHaveAttribute("href", /Rikelmi_EN\.pdf$/);
});

test("o WhatsApp só abre depois que o postal se fecha", async ({ page, context }) => {
  await context.route("https://wa.me/**", (r) => r.fulfill({ body: "ok" }));
  await abre(page);
  await page.locator("#cid").fill("aparecida de goi");
  await page.locator("#sug li").first().click();
  await page.locator("#msg").fill("Olá & até logo");
  await page.locator("#zap").click();
  await page.waitForTimeout(900);
  expect(context.pages()).toHaveLength(1);
  const guia = await context.waitForEvent("page");
  await guia.waitForURL(/wa\.me/);
  expect(page.url()).not.toContain("wa.me");
  const texto = new URL(guia.url()).searchParams.get("text");
  expect(texto).toContain("Aparecida de Goiânia (GO)");
  expect(texto).toContain("Olá & até logo");
});

test("sem movimento, cada projeto vira um bloco parado", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await abre(page);
  const textos = page.locator("article");
  await expect(textos.locator("canvas")).toHaveCount(await textos.count());
  await expect(textos.last()).toBeVisible();
});

test("sem JavaScript, os textos continuam na página", async ({ browser }) => {
  const contexto = await browser.newContext({ javaScriptEnabled: false });
  const page = await contexto.newPage();
  await page.goto("http://localhost:8000/");
  await expect(page.getByText("O primeiro tranca o carro.")).toBeVisible();
  await contexto.close();
});

test("links da versão antiga caem no lugar certo", async ({ page }) => {
  await page.goto("/#laboratorio");
  await expect(page.locator("article.on")).toHaveAttribute("data-c", "brasil");
});

test("as ações de cada projeto cabem em uma linha e na tela", async ({ page }) => {
  await abre(page);
  const inicios = await page.evaluate(async () => {
    const { CENAS } = await import(new URL("js/cenas/roteiro.js", document.baseURI));
    return [...document.querySelectorAll("article:has(.acoes)")].map(
      (a) => CENAS.find((c) => c.id == a.dataset.c).i + +a.dataset.q,
    );
  });
  expect(inicios).toHaveLength(6);
  for (const inicio of inicios) {
    await vaiParaCena(page, inicio);
    await expect(page.locator("article.on .acoes")).toBeVisible();
    await page.waitForTimeout(700); // o texto entra deslizando
    const sobra = await page.evaluate(() => {
      const caixas = [...document.querySelector("article.on .acoes").children].map((x) =>
        x.getBoundingClientRect(),
      );
      return {
        linhas: new Set(caixas.map((c) => Math.round(c.top))).size,
        embaixo: innerHeight - Math.max(...caixas.map((c) => c.bottom)),
      };
    });
    expect(sobra.linhas).toBe(1);
    expect(sobra.embaixo).toBeGreaterThan(0);
  }
});

test("a página de erro mostra o caminho pedido como texto e leva ao início", async ({ page }) => {
  const { readFile } = await import("node:fs/promises");
  const pagina = await readFile("404.html", "utf8");
  await page.route("**/nao/existe*", (r) => r.fulfill({ contentType: "text/html", body: pagina }));
  await page.goto("/nao/existe%3Cb%3E");
  await expect(page.locator("#pedido")).toHaveText("/nao/existe<b>");
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  await page.getByRole("link", { name: "Voltar para o início" }).click();
  await expect(page.locator("article.on")).toHaveAttribute("data-c", "topo");
});

test("quem insiste no pino da página de erro acha o pequi", async ({ page }) => {
  await page.goto("/404.html");
  const pino = page.getByRole("button", { name: "Procurar em outro lugar" });
  await expect(page.locator("#bilhete")).toHaveText("era por aqui...");
  await pino.focus();
  for (let i = 0; i < 5; i++) await page.keyboard.press("Enter");
  await expect(page.locator("#bilhete")).toHaveText("achei foi um pequi");
  await expect(page.locator(".cena")).toHaveClass(/achou/);
});

test("a luz de candeia escolhida em outra página do domínio vale aqui", async ({ page, context }) => {
  const url = "http://localhost";
  await context.addCookies([
    { name: "tema", value: "dark", url },
    { name: "candeia", value: "1", url },
  ]);
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-t", "candeia");
  await context.clearCookies({ name: "candeia" });
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-t", "dark");
});

test("na quinta buzina o carro da página de erro entra na Rua Sem Saída e volta", async ({ page }) => {
  await page.goto("/404.html");
  const bilhete = page.locator("#bilhete");
  await page.getByRole("button", { name: "Buzinar para o carro" }).focus();
  for (let i = 0; i < 5; i++) await page.keyboard.press("Enter");
  await expect(bilhete).toHaveText("chega, vou por aqui");
  await expect(bilhete).toHaveText("era sem saída mesmo", { timeout: 8000 });
  await expect(bilhete).toHaveText("era por aqui...", { timeout: 12000 });
  expect(await page.locator(".carro").evaluate((c) => c.getAnimations()[0].playbackRate)).toBe(1);
});

test("quem vai a uma demonstração e volta continua de onde parou", async ({ page }) => {
  await page.route("http://lucasrikelmi.github.io/**", (r) =>
    r.fulfill({ contentType: "text/html", body: '<a href="http://localhost:8000/">Voltar</a>' }),
  );
  await abre(page);
  await vaiParaCena(page, 8);
  await page.waitForTimeout(500);
  const antes = await page.evaluate(() => scrollY);
  // http, como o servidor de teste: de https para http o navegador não conta de onde a pessoa veio
  await page.goto("http://lucasrikelmi.github.io/demonstracao/");
  await page.getByText("Voltar").click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(antes, -1);
  await expect(page.locator("article.on")).toHaveAttribute("data-c", "locadora");
});

test("GitHub e LinkedIn abrem em outra guia, as demonstrações na mesma", async ({ page }) => {
  await abre(page);
  const destinos = await page.evaluate(() =>
    [...document.querySelectorAll('a[href^="http"]')].map((a) => [a.hostname, a.target]),
  );
  for (const [site, guia] of destinos)
    expect(guia, site).toBe(/github\.com|linkedin/.test(site) ? "_blank" : "");
});

for (const [largura, altura] of [
  [1366, 615],
  [1440, 900],
  [1920, 1080],
])
  test(`o menu mostra cada seção inteira e no meio em ${largura}x${altura}`, async ({ page }) => {
    await page.setViewportSize({ width: largura, height: altura });
    await abre(page);
    for (const [id, de, ate] of [
      ["stack", ".scab", ".onde"],
      ["experiencia", ".excab", ".linha"],
      ["cv", ".mesa", ".mesa"],
      ["contato", ".recado", "#copia"],
    ]) {
      await page.locator(`header nav a[href="#${id}"]`).click();
      await page.waitForTimeout(1700);
      const [acima, abaixo] = await page.evaluate(
        ([de, ate]) => [
          document.querySelector(de).getBoundingClientRect().top -
            document.querySelector(".cima").offsetHeight,
          innerHeight - document.querySelector(ate).getBoundingClientRect().bottom,
        ],
        [de, ate],
      );
      expect(acima, `${id} acima`).toBeGreaterThanOrEqual(0);
      expect(abaixo, `${id} abaixo`).toBeGreaterThanOrEqual(0);
      expect(Math.abs(acima - abaixo), `${id} centrado`).toBeLessThan(90);
    }
  });

test("o carro da página de erro buzina baixinho", async ({ page }) => {
  await page.addInitScript(() => {
    window.notas = 0;
    window.pico = 0;
    const liga = OscillatorNode.prototype.start,
      sobe = AudioParam.prototype.linearRampToValueAtTime;
    OscillatorNode.prototype.start = function (t) {
      window.notas++;
      return liga.call(this, t);
    };
    AudioParam.prototype.linearRampToValueAtTime = function (v, t) {
      window.pico = Math.max(window.pico, v);
      return sobe.call(this, v, t);
    };
  });
  await page.goto("/404.html");
  expect(await page.evaluate(() => window.notas)).toBe(0);
  await page.getByRole("button", { name: "Buzinar para o carro" }).focus();
  await page.keyboard.press("Enter");
  expect(await page.evaluate(() => [window.notas, window.pico <= 0.05])).toEqual([4, true]);
});

test("o ícone da aba acompanha o tema", async ({ page, request }) => {
  const icone = page.locator('link[rel="icon"]');
  for (const [tema, arquivo] of [
    ["light", "icone.svg"],
    ["dark", "icone-escuro.svg"],
    ["candeia", "icone-candeia.svg"],
  ]) {
    await page.goto("/");
    await page.evaluate((t) => document.querySelector(`.tema [data-m="${t}"]`).click(), tema);
    await expect(icone).toHaveAttribute("href", `imagens/${arquivo}`);
    await page.goto("/404.html");
    await expect(icone).toHaveAttribute("href", `/imagens/${arquivo}`);
    expect((await request.get(`/imagens/${arquivo}`)).ok()).toBe(true);
  }
});
