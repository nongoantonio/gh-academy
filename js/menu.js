// Menu hambúrguer: abre/fecha, acessível por teclado e destaca a secção visível.
export function iniciarMenu() {
  const botao = document.querySelector("#hamburguer");
  const menu = document.querySelector("#menu");
  const ligacoes = [...menu.querySelectorAll("a:not(.so-movel)")];

  const definir = (aberto) => {
    menu.classList.toggle("aberto", aberto);
    botao.setAttribute("aria-expanded", String(aberto));
    botao.setAttribute("aria-label", aberto ? "Fechar menu" : "Abrir menu");
  };

  botao.addEventListener("click", () =>
    definir(botao.getAttribute("aria-expanded") !== "true")
  );

  // Fecha ao escolher uma ligação, ao carregar Esc ou ao clicar fora do cabeçalho
  menu.addEventListener("click", ({ target }) => target.closest("a") && definir(false));
  document.addEventListener("keydown", ({ key }) => key === "Escape" && definir(false));
  document.addEventListener("click", ({ target }) => {
    if (!target.closest(".cabecalho")) definir(false);
  });

  // Se o ecrã ficar grande (ex.: rodar o telemóvel), volta ao estado normal
  matchMedia("(min-width: 821px)").addEventListener("change", ({ matches }) => {
    if (matches) definir(false);
  });

  // IntersectionObserver: marca a ligação da secção que está no ecrã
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
