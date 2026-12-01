// Efeitos e interações. Script normal, independente do resto do site.
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduzir = matchMedia("(prefers-reduced-motion: reduce)").matches;

  $("#ano").textContent = new Date().getFullYear();

  // Números reais, contados a partir da própria página
  const alvos = {
    js: $$('.grelha article[data-cat="js"]').length,
    total: $$(".grelha article").length,
    cursos: $$("#curso option:not([value=''])").length,
  };
  $$("[data-conta]").forEach((el) => (el.dataset.alvo = alvos[el.dataset.conta]));

  const contar = (el) => {
    const alvo = Number(el.dataset.alvo), sufixo = el.dataset.sufixo ?? "";
    if (reduzir) return void (el.textContent = alvo + sufixo);
    const inicio = performance.now(), duracao = 1400;
    const passo = (agora) => {
      const t = Math.min((agora - inicio) / duracao, 1);
      el.textContent = Math.round(alvo * (1 - (1 - t) ** 3)) + sufixo; // easing
      if (t < 1) requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  };

  // Revelar elementos ao fazer scroll
  const alvosRevelar = ".secao h2, .secao > p, .missao article, .numeros, .grelha article, .filtros, .cta-rodape, .rodape-grelha .col";
  $$(alvosRevelar).forEach((el, i) => {
    el.classList.add("revelar");
    el.style.setProperty("--atraso", `${(i % 4) * 90}ms`);
  });
  if ("IntersectionObserver" in window) {
    const obs = new IntersectionObserver((entradas) => {
      for (const { isIntersecting, target } of entradas) {
        if (!isIntersecting) continue;
        target.classList.add("visivel");
        if (target.matches(".numeros")) $$("[data-alvo]", target).forEach(contar);
        obs.unobserve(target);
      }
    }, { threshold: 0.15 });
    $$(".revelar").forEach((el) => obs.observe(el));
  } else {
    $$(".revelar").forEach((el) => el.classList.add("visivel"));
    $$("[data-alvo]").forEach(contar);
  }

  // Barra de progresso e botão "voltar ao topo"
  const barra = $("#progresso"), topo = $("#topo");
  const aoRolar = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    barra.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    topo.classList.toggle("mostrar", scrollY > 600);
  };
  addEventListener("scroll", aoRolar, { passive: true });
  aoRolar();
  topo.addEventListener("click", () => scrollTo({ top: 0, behavior: reduzir ? "auto" : "smooth" }));

  // Palavra rotativa no topo
  const palavra = $("#palavra");
  const palavras = ["JavaScript", "HTML5", "CSS3", "Git e GitHub", "Fetch API"];
  if (palavra && !reduzir) {
    let n = 0;
    setInterval(() => {
      palavra.classList.add("sai");
      setTimeout(() => { n = (n + 1) % palavras.length; palavra.textContent = palavras[n]; palavra.classList.remove("sai"); }, 300);
    }, 2200);
  }

  // Filtros das tecnologias
  const botoes = $$(".filtros button");
  botoes.forEach((b) => b.addEventListener("click", () => {
    const filtro = b.dataset.filtro;
    botoes.forEach((x) => {
      const ativo = x === b;
      x.classList.toggle("ativo", ativo);
      x.setAttribute("aria-pressed", String(ativo));
    });
    $$(".grelha article").forEach((a) => (a.hidden = filtro !== "todos" && a.dataset.cat !== filtro));
  }));

  // Botão "Copiar" em cada bloco de código
  $$(".grelha pre").forEach((pre) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "copiar"; b.textContent = "Copiar";
    b.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText($("code", pre).textContent); b.textContent = "Copiado!"; }
      catch { b.textContent = "Erro"; }
      setTimeout(() => (b.textContent = "Copiar"), 1500);
    });
    pre.append(b);
  });
})();
