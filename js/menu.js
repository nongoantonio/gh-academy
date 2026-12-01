// Menu hambúrguer. É um script normal (não módulo) e não depende do script.js,
// por isso funciona mesmo que outra parte do site falhe.
(() => {
  const botao = document.querySelector("#hamburguer");
  const menu = document.querySelector("#menu");
  if (!botao || !menu) return;

  const ligacoes = [...menu.querySelectorAll("a:not(.so-movel)")];

  const definir = (aberto) => {
    menu.classList.toggle("aberto", aberto);
    botao.setAttribute("aria-expanded", String(aberto));
    botao.setAttribute("aria-label", aberto ? "Fechar menu" : "Abrir menu");
  };

  botao.addEventListener("click", () =>
    definir(botao.getAttribute("aria-expanded") !== "true")
  );

  // Fecha ao escolher uma ligação, ao carregar Esc ou ao tocar fora do cabeçalho
  menu.addEventListener("click", (e) => {
    if (e.target.closest("a")) definir(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") definir(false);
  });
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".cabecalho")) definir(false);
  });

  // Se o ecrã ficar largo (ex.: rodar o telemóvel), volta ao estado normal
  window.matchMedia("(min-width: 821px)").addEventListener("change", (e) => {
    if (e.matches) definir(false);
  });

  // Destaca a ligação da secção visível (se o navegador suportar)
  if ("IntersectionObserver" in window) {
    const observador = new IntersectionObserver(
      (entradas) => {
        for (const { isIntersecting, target } of entradas) {
          if (!isIntersecting) continue;
          ligacoes.forEach((a) => a.classList.toggle("ativo", a.hash === `#${target.id}`));
        }
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );
    ligacoes
      .map((a) => document.querySelector(a.hash))
      .filter(Boolean)
      .forEach((secao) => observador.observe(secao));
  }
})();
