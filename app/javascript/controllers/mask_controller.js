import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
  cnpj(event) {
    let input = event.target
    // Remove tudo o que não for número temporariamente
    let value = input.value.replace(/\D/g, "")

    // Trava o tamanho máximo em 14 dígitos puros
    if (value.length > 14) {
      value = value.slice(0, 14)
    }

    // Aplica a formatação posicional (XX.XXX.XXX/XXXX-XX)
    if (value.length > 12) {
      value = value.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, "$1.$2.$3/$4-$5")
    } else if (value.length > 8) {
      value = value.replace(/^(\d{2})(\d{3})(\d{3})(\d{0,4})$/, "$1.$2.$3/$4")
    } else if (value.length > 5) {
      value = value.replace(/^(\d{2})(\d{3})(\d{0,3})$/, "$1.$2.$3")
    } else if (value.length > 2) {
      value = value.replace(/^(\d{2})(\d{0,3})$/, "$1.$2")
    }

    // Devolve o texto formatado para o campo da tela
    input.value = value
  }
}