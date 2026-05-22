import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
  connect() {
    //verifica se o controlodar funciona
    console.log("O controlador Flash acordou e está contando os 15 segundos!"); 
    
    setTimeout(() => {
      this.fechar()
    }, 15000)
  }

  fechar() {
    this.element.style.transition = "opacity 0.5s ease"
    this.element.style.opacity = "0"

    setTimeout(() => {
      this.element.remove()
    }, 500)
  }
}