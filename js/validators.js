// Módulo ES: exporta regras de validação.
// Cada regra devolve "" quando está tudo certo ou a mensagem de erro.
export const regras = {
  nome: (v) =>
    v.trim().split(/\s+/).length >= 2 ? "" : "Escreve o nome e o apelido.",
  email: (v) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? "" : "Escreve um email válido, como nome@exemplo.com.",
  curso: (v) => (v ? "" : "Escolhe um curso."),
  nascimento: (v) =>
    v && new Date(v) < new Date() ? "" : "Indica uma data de nascimento válida.",
  telefone: (v) =>
    /^9\d{8}$/.test(v.replaceAll(" ", "")) ? "" : "Usa 9 dígitos a começar por 9, ex.: 923 456 789.",
};

// Devolve só os campos com erro, ex.: { email: "..." }
export const validar = (dados) =>
  Object.fromEntries(
    Object.entries(regras)
      .map(([campo, regra]) => [campo, regra(dados[campo] ?? "")])
      .filter(([, mensagem]) => mensagem)
  );
