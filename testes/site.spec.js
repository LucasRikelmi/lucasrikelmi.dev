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

test("o WhatsApp só abre depois que o postal se fecha", async ({ page }) => {
  await page.route("https://wa.me/**", (r) => r.fulfill({ body: "ok" }));
  await abre(page);
  await page.locator("#cid").fill("aparecida de goi");
  await page.locator("#sug li").first().click();
  await page.locator("#msg").fill("Olá & até logo");
  await page.locator("#zap").click();
  await page.waitForTimeout(900);
  expect(page.url()).not.toContain("wa.me");
  await page.waitForURL(/wa\.me/);
  const texto = new URL(page.url()).searchParams.get("text");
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
