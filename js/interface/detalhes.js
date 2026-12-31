// Janela “Por dentro” de cada projeto
import { DETALHES } from "../dados/detalhes.js";

export const dialogo = document.querySelector("dialog");

export function iniciaDetalhes() {
  document.querySelectorAll("[data-d]").forEach((b) =>
    b.addEventListener("click", () => {
      const p = DETALHES[b.dataset.d];
      const h = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
      dialogo.querySelector(".dc").innerHTML =
        `<h3>${p.titulo}</h3><ul>${p.itens.map((x) => `<li>${h(x)}</li>`).join("")}</ul>${p.codigo ? `<pre tabindex="0">${h(p.codigo)}</pre>` : ""}`;
      dialogo.showModal();
      dialogo.scrollTop = 0;
    }),
  );
  dialogo.querySelector(".fechar").onclick = () => dialogo.close();
  dialogo.addEventListener("click", (e) => {
    if (e.target === dialogo) dialogo.close();
  });
}
