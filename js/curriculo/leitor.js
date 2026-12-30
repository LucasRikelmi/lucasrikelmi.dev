// Folha do currículo: marca-texto, verso em inglês e leitura ampliada
import { dialogo } from "../interface/detalhes.js";

export function iniciaCurriculo() {
  const le = document.querySelector(".leitor"),
    gi = le.querySelector(".gira"),
    fc = [...le.querySelectorAll(".face")],
    bm = [...document.querySelectorAll(".marca button")],
    bl_ = [...document.querySelectorAll(".lingua button")],
    li = document.querySelector(".lingua");
  let L = "pt",
    m = -1;
  // alturas medidas no PDF, em fração da página; as duas folhas têm a mesma diagramação
  const Z = [
    [0.199, 0.514],
    [0.518, 0.743],
    [0.747, 0.859],
    [0.14, 0.195],
  ];
  function por() {
    const z = Z[m],
      w = le.clientWidth,
      h = le.clientHeight,
      al = (w * 1754) / 1240;
    let s = 1,
      y = 0,
      x = 0;
    if (z) {
      s = Math.min(1.17, (h * 0.94) / ((z[1] - z[0]) * al));
      s = Math.max(1, s);
      y = h / 2 - ((z[0] + z[1]) / 2) * al * s;
      y = Math.min(0, Math.max(h - al * s, y));
      x = (w * (1 - s)) / 2;
    }
    fc.forEach((f) => {
      f.firstChild.style.transform = `translate(${x}px,${y}px) scale(${s})`;
      const t = f.querySelector(".tinta");
      t.className = "tinta" + (z ? " vai" : "");
      if (z) {
        t.style.top = z[0] * 100 + "%";
        t.style.height = (z[1] - z[0]) * 100 + "%";
      }
    });
    bm.forEach((b) => b.setAttribute("aria-pressed", +b.dataset.m === m));
  }
  bm.forEach((b) =>
    b.addEventListener("click", () => {
      m = +b.dataset.m;
      fc.forEach((f) => {
        const t = f.querySelector(".tinta");
        t.className = "tinta";
        void t.offsetWidth;
      });
      por();
    }),
  );
  bl_.forEach((b) =>
    b.addEventListener("click", () => {
      L = b.dataset.l;
      gi.classList.toggle("en", L == "en");
      li.classList.toggle("en", L == "en");
      bl_.forEach((k) => k.setAttribute("aria-pressed", k === b));
      fc.forEach((f, i) => f.setAttribute("aria-hidden", (i == 1) != (L == "en")));
      document.querySelector(".pdf").href = `curriculo/Curriculo_Lucas_Rikelmi${L == "en" ? "_EN" : ""}.pdf`;
    }),
  );
  le.querySelector(".abre").addEventListener("click", () => {
    dialogo.querySelector(".dc").innerHTML = '<div class="folha" tabindex="0"></div>';
    const f = dialogo.querySelector(".folha");
    f.append(fc[L == "en" ? 1 : 0].querySelector("img").cloneNode());
    dialogo.classList.add("larga");
    dialogo.showModal();
    dialogo.scrollTop = 0;
    f.scrollLeft = (f.scrollWidth - f.clientWidth) * 0.12;
  });
  dialogo.addEventListener("close", () => dialogo.classList.remove("larga"));
  new ResizeObserver(por).observe(le);
}
