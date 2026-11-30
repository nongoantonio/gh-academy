// Classe com campo privado (#chave): só é acessível dentro da classe.
export class Repositorio {
  #chave;

  constructor(chave) {
    this.#chave = chave;
  }

  get todos() {
    try {
      return JSON.parse(localStorage.getItem(this.#chave)) ?? [];
    } catch {
      return [];
    }
  }

  #guardar(lista) {
    localStorage.setItem(this.#chave, JSON.stringify(lista));
  }

  add(item) {
    this.#guardar([...this.todos, item]); // spread: cria nova lista
  }

  remove(id) {
    this.#guardar(this.todos.filter((item) => item.id !== id));
  }
}
