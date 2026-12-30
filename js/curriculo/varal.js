// Varal de experiências puxado pela linha do tempo
import { limita, mistura, suave } from "../nucleo/numeros.js";
import { semMovimento } from "../nucleo/palco.js";

export function iniciaVaral() {
  const X = (i) => i.getFullYear() * 12 + i.getMonth() - (2021 * 12 + 9),
    HOJE = limita(X(new Date()), 62, 86),
    FIM = 87; // mês 0 = out. 2021; fim = dez. 2028
  const E = [
    {
      n: "Rede Click",
      a: 0,
      b: 23,
    },
    {
      n: "UNIFAN",
      a: 23,
      b: 29,
    },
    {
      n: "faculdade",
      a: 27,
      b: FIM,
      vem: 1,
    },
    {
      n: "IBGE",
      a: 29,
      b: HOJE + 1,
    },
    {
      n: "monitoria",
      a: 59,
      b: Math.min(63, HOJE + 1),
    },
  ];
  const raiz = document.getElementById("experiencia"),
    pap = [...raiz.querySelectorAll(".papel")],
    fic = [...raiz.querySelectorAll(".fichas>div")],
    var_ = raiz.querySelector(".varal"),
    ent_ = raiz.querySelector("input"),
    bar = [...raiz.querySelectorAll(".barras i")],
    MES = "jan. fev. mar. abr. maio jun. jul. ago. set. out. nov. dez.".split(" ");
  const pct = (m) => (m / FIM) * 100 + "%";
  let t = HOJE,
    sel = -1,
    tocando = 0;
  ent_.max = HOJE;
  ent_.style.width = `calc(${pct(HOJE)} + 36px)`;
  bar.forEach((b, i) => {
    const e = E[i],
      f = e.vem ? HOJE + 1 : e.b;
    Object.assign(b.style, {
      left: pct(e.a),
      width: pct(f - e.a),
      top: i * 15 + "px",
    });
    if (e.vem) {
      const v = document.createElement("i");
      v.className = "vem";
      Object.assign(v.style, {
        left: pct(f),
        width: pct(e.b - f),
        top: i * 15 + "px",
      });
      b.after(v);
    }
  });
  raiz.querySelector(".anos").innerHTML = [2022, 2023, 2024, 2025, 2026, 2027, 2028]
    .map((a) => `<span style="left:${pct((a - 2021) * 12 - 9)}">${a}</span>`)
    .join("");
  const nomeMes = (m) => MES[(m + 9) % 12] + " " + (2021 + Math.floor((m + 9) / 12));
  function elege(i, rola) {
    if (i === sel) return;
    sel = i;
    pap.forEach((p, k) => p.setAttribute("aria-pressed", k === i));
    fic.forEach((f, k) => f.classList.toggle("on", k === i));
    bar.forEach((b, k) => b.classList.toggle("eu", k === i));
    if (rola !== false && var_.scrollWidth > var_.clientWidth + 4) {
      const p = pap[i];
      var_.scrollTo({
        left: p.offsetLeft + p.offsetWidth / 2 - var_.clientWidth / 2,
        behavior: semMovimento ? "auto" : "smooth",
      });
    }
  }
  function vaiMes(m, auto) {
    t = m;
    ent_.value = m;
    pap.forEach((p, i) => {
      const falta = E[i].a > m;
      if (p.classList.contains("ainda") && !falta) {
        p.classList.remove("caiu");
        void p.offsetWidth;
        p.classList.add("caiu");
      }
      p.classList.toggle("ainda", falta);
    });
    const at = E.filter((e) => e.a <= m && m < e.b).map((e) => e.n);
    raiz.querySelector(".mes b").textContent = nomeMes(m);
    raiz.querySelector(".mes span").textContent =
      at.length > 1 ? at.slice(0, -1).join(", ") + " e " + at.at(-1) : at[0];
    ent_.setAttribute("aria-valuetext", nomeMes(m) + ": " + at.join(", "));
    if (auto) elege(E.reduce((r, e, i) => (e.a <= m && m < e.b ? i : r), 0));
  }
  pap.forEach((p, i) => {
    p.setAttribute("aria-label", fic[i].querySelector("h3").textContent + ", " + E[i].n);
    p.addEventListener("click", () => {
      cancelAnimationFrame(tocando);
      if (E[i].a > t || tocando) vaiMes(HOJE);
      tocando = 0;
      elege(i);
    });
  });
  ent_.addEventListener("input", () => {
    cancelAnimationFrame(tocando);
    tocando = 0;
    vaiMes(+ent_.value, true);
  });
  // o varal balança quando é arrastado
  let sx = 0,
    sq = 0;
  var_.addEventListener(
    "scroll",
    () => {
      if (semMovimento) return;
      const d = limita((var_.scrollLeft - sx) * 0.35, -9, 9);
      sx = var_.scrollLeft;
      pap.forEach((p) => p.style.setProperty("--v", d.toFixed(1) + "deg"));
      clearTimeout(sq);
      sq = setTimeout(() => pap.forEach((p) => p.style.setProperty("--v", "0deg")), 70);
    },
    {
      passive: true,
    },
  );
  vaiMes(HOJE, true);
  if (!semMovimento)
    new IntersectionObserver(
      (r, o) => {
        if (!r[0].isIntersecting) return;
        o.disconnect();
        if (document.activeElement && raiz.contains(document.activeElement)) return;
        const t0 = performance.now();
        vaiMes(0, true);
        const f = (n) => {
          const k = limita((n - t0 - 350) / 3200);
          const m = Math.round(HOJE * mistura(k, suave(k), 0.6));
          if (m !== t) vaiMes(m, true);
          tocando = k < 1 ? requestAnimationFrame(f) : 0;
        };
        tocando = requestAnimationFrame(f);
      },
      {
        threshold: 0.6,
      },
    ).observe(var_);
}
