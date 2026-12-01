import { Repositorio } from "./js/store.js";
import { validar, regras } from "./js/validators.js";

const repo = new Repositorio("gh-academy:alunos");

const $ = (seletor) => document.querySelector(seletor);
const form = $("#form");
const botao = $("#enviar");
const rotuloBotao = botao.innerHTML; // guarda o ícone e o texto originais
const dialogo = $("#confirmacao");
const lista = $("#lista");
const resumo = $("#resumo");

// Usa os métodos modernos quando existem; senão, uma alternativa para navegadores mais antigos
const agruparPor = (itens, chave) =>
  Object.groupBy?.(itens, chave) ??
  itens.reduce((grupos, item) => ((grupos[chave(item)] ??= []).push(item), grupos), {});

const maisRecentes = (a, b) => b.criadoEm.localeCompare(a.criadoEm);
const ordenar = (itens) => itens.toSorted?.(maisRecentes) ?? [...itens].sort(maisRecentes);

const esperar = (ms) => new Promise((resolver) => setTimeout(resolver, ms));

const escapar = (texto) =>
  String(texto).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const formatarData = (iso) =>
  new Intl.DateTimeFormat("pt-AO", { dateStyle: "medium", timeStyle: "short" }).format(new Date(iso));

function mostrarErros(erros) {
  for (const campo of form.elements) {
    if (!campo.name) continue;
    const mensagem = erros[campo.name] ?? "";
    campo.setAttribute("aria-invalid", String(Boolean(mensagem)));
    const alvo = $(`#erro-${campo.name}`);
    if (alvo) alvo.textContent = mensagem;
  }
}

function render() {
  const alunos = repo.todos;

  // Object.groupBy agrupa por curso: { "Fotografia": [...], ... }
  const porCurso = agruparPor(alunos, ({ curso }) => curso);
  resumo.innerHTML = Object.entries(porCurso)
    .map(([curso, grupo]) => `<li>${escapar(curso)}: <strong>${grupo.length}</strong></li>`)
    .join("");

  if (alunos.length === 0) {
    lista.innerHTML = `<li class="vazio">Ainda não há alunos inscritos. Preenche o formulário para adicionar o primeiro.</li>`;
    return;
  }

  // toSorted não altera o array original
  lista.innerHTML = ordenar(alunos)
    .map(({ id, nome, curso, telefone, criadoEm }) => `
      <li>
        <div>
          <strong>${escapar(nome)}</strong>
          <small>${escapar(curso)}, +244 ${escapar(telefone)}<br>${formatarData(criadoEm)}</small>
        </div>
        <button type="button" data-remover="${id}">Remover</button>
      </li>`)
    .join("");
}

// Formata o telefone enquanto escreves: 923456789 -> 923 456 789
form.telefone.addEventListener("input", ({ target }) => {
  target.value = target.value.replace(/\D/g, "").slice(0, 9).replace(/(\d{3})(?=\d)/g, "$1 ");
});

$("#info").addEventListener("input", ({ target }) => {
  $("#contador").textContent = `${target.value.length}/${target.maxLength}`;
});

// Se o campo estava com erro, valida de novo enquanto o aluno corrige
form.addEventListener("input", ({ target: { name, value } }) => {
  if (!name || !regras[name]) return;
  const campo = form.elements[name];
  if (campo.getAttribute("aria-invalid") !== "true") return;
  const mensagem = regras[name](value);
  campo.setAttribute("aria-invalid", String(Boolean(mensagem)));
  $(`#erro-${name}`).textContent = mensagem;
});

form.addEventListener("submit", async (evento) => {
  evento.preventDefault();

  const dados = Object.fromEntries(new FormData(form));
  const erros = validar(dados);
  mostrarErros(erros);

  const primeiroErro = Object.keys(erros).at(0);
  if (primeiroErro) {
    form.elements[primeiroErro].focus();
    return;
  }

  botao.disabled = true;
  botao.textContent = "A guardar...";
  try {
    await esperar(600); // simula o envio a um servidor

    const { nome, info, ...resto } = dados;
    const aluno = {
      id: crypto.randomUUID(),
      criadoEm: new Date().toISOString(),
      nome: nome.trim(),
      info: info?.trim() || "—",
      ...resto,
    };

    repo.add(aluno);
    render();
    $("#nome-confirmado").textContent = aluno.nome;
    dialogo.showModal();
    form.reset();
    $("#contador").textContent = "0/200";
  } finally {
    botao.disabled = false;
    botao.innerHTML = rotuloBotao;
  }
});

// Delegação de eventos: um só listener para todos os botões "Remover"
lista.addEventListener("click", ({ target }) => {
  const id = target.closest("[data-remover]")?.dataset.remover;
  if (!id) return;
  repo.remove(id);
  render();
});

render();
