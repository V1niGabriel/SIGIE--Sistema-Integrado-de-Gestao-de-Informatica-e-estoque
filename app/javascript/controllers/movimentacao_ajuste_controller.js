import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
  static targets = ["itemId", "quantidade", "estoqueInfo"]

  connect() {
    const tipoSelect = this.element.querySelector("select[name*='tipo']")
    tipoSelect?.addEventListener("change", () => this.#applyLimit())
  }

  onItemChange() {
    this.#applyLimit()
  }

  #applyLimit() {
    const estoque = parseInt(this.itemIdTarget.dataset.estoque)
    const tipoSelect = this.element.querySelector("select[name*='tipo']")
    const isSaida = tipoSelect?.value === "saida_avulsa"

    if (isNaN(estoque)) {
      this.estoqueInfoTarget.textContent = ""
      this.quantidadeTarget.removeAttribute("max")
      return
    }

    this.estoqueInfoTarget.textContent = `Disponível em estoque: ${estoque}`

    if (isSaida) {
      this.quantidadeTarget.max = estoque
      if (parseInt(this.quantidadeTarget.value) > estoque) {
        this.quantidadeTarget.value = estoque < 1 ? 1 : estoque
      }
    } else {
      this.quantidadeTarget.removeAttribute("max")
    }
  }
}
