import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
  static targets = ["itemsBody", "total", "rowTemplate", "novoItemModal", "novoItemForm", "novoItemFeedback", "novoItemFornecedorId", "novoItemFornecedorNome"]
  static values = { items: Array }

  connect() {
    this.updateTotal()
  }

  // ---- Carrinho ----

  addItem() {
    const template = this.rowTemplateTarget.content.cloneNode(true)
    const row = template.querySelector("tr")
    const index = Date.now()
    row.innerHTML = row.innerHTML.replaceAll("NEW_RECORD", index)
    this.itemsBodyTarget.appendChild(row)
  }

  removeItem(event) {
    const row = event.target.closest("tr")
    const destroyInput = row.querySelector("input[name*='_destroy']")
    if (destroyInput) {
      destroyInput.value = "1"
      row.style.display = "none"
    } else {
      row.remove()
    }
    this.updateTotal()
  }

  // ---- Busca de item por texto ----

  filterItems(event) {
    const input = event.target
    const query = input.value.toLowerCase().trim()
    const row = input.closest("tr")
    const dropdown = row.querySelector(".item-dropdown")
    const hiddenInput = row.querySelector("input[name*='item_id']")

    hiddenInput.value = ""
    this.updateTotal()

    const filtered = query.length === 0
      ? this.itemsValue
      : this.itemsValue.filter(i => i.descricao.toLowerCase().includes(query))

    dropdown.innerHTML = filtered.map(i =>
      `<li class="item-option" data-id="${i.id}" data-descricao="${i.descricao}"
           data-preco="${i.preco_custo}" data-estoque="${i.estoque}">
        ${i.descricao}
        <span class="item-option-estoque">${i.estoque} em estoque</span>
      </li>`
    ).join("")

    dropdown.style.display = filtered.length > 0 ? "block" : "none"

    dropdown.querySelectorAll(".item-option").forEach(li => {
      li.addEventListener("mousedown", (e) => {
        e.preventDefault()
        this.selectItem(row, li)
      })
    })
  }

  selectItem(row, li) {
    const id = li.dataset.id
    const descricao = li.dataset.descricao
    const preco = parseFloat(li.dataset.preco)
    const estoque = parseInt(li.dataset.estoque)

    const searchInput = row.querySelector(".item-search-input")
    const hiddenInput = row.querySelector("input[name*='item_id']")
    const priceInput = row.querySelector("input[name*='preco_unitario']")
    const qtyInput = row.querySelector("input[name*='quantidade']")
    const dropdown = row.querySelector(".item-dropdown")

    const existingRow = this.findRowWithItem(id, row)
    if (existingRow) {
      const existingQty = existingRow.querySelector("input[name*='quantidade']")
      existingQty.value = parseInt(existingQty.value || 1) + 1
      this.recalcRow(existingRow)
      row.remove()
      this.updateTotal()
      return
    }

    searchInput.value = descricao
    hiddenInput.value = id
    priceInput.value = preco.toFixed(2)
    qtyInput.min = 1
    qtyInput.max = ""
    if (!qtyInput.value || parseInt(qtyInput.value) < 1) qtyInput.value = 1
    dropdown.style.display = "none"

    this.recalcRow(row)
  }

  hideDropdown(event) {
    const row = event.target.closest("tr")
    if (!row) return
    setTimeout(() => {
      const dropdown = row.querySelector(".item-dropdown")
      if (dropdown) dropdown.style.display = "none"
    }, 150)
  }

  updateSubtotal(event) {
    const input = event.target
    if (parseInt(input.value) < 1) input.value = 1
    this.recalcRow(input.closest("tr"))
  }

  // ---- Modal Novo Produto ----

  openNovoItemModal() {
    const fornecedorSelect = this.element.querySelector("select[name='compra[fornecedor_id]']")
    const selectedOption = fornecedorSelect?.options[fornecedorSelect.selectedIndex]
    const fornecedorId = selectedOption?.value || ""

    if (!fornecedorId) {
      alert("Selecione um fornecedor antes de adicionar um novo produto.")
      return
    }

    this.novoItemFornecedorIdTarget.value = fornecedorId
    this.novoItemFornecedorNomeTarget.textContent = selectedOption.text

    this.novoItemModalTarget.style.display = "flex"
    this.novoItemFeedbackTarget.textContent = ""
    this.novoItemFormTarget.reset()

    this.novoItemFornecedorIdTarget.value = fornecedorId
  }

  closeNovoItemModal() {
    this.novoItemModalTarget.style.display = "none"
  }

  closeNovoItemModalOnBackdrop(event) {
    if (event.target === this.novoItemModalTarget) this.closeNovoItemModal()
  }

  submitNovoItem(event) {
    event.preventDefault()
    const form = this.novoItemFormTarget
    const feedback = this.novoItemFeedbackTarget

    const descricao = form.querySelector("[name='item[descricao]']").value.trim()
    const precoCusto = parseFloat(form.querySelector("[name='item[preco_custo]']").value)

    if (!this.novoItemFornecedorIdTarget.value) {
      feedback.textContent = "Selecione um fornecedor na compra antes de adicionar um novo produto."
      feedback.style.color = "#ef4444"
      return
    }
    if (!descricao) {
      feedback.textContent = "Descrição é obrigatória."
      feedback.style.color = "#ef4444"
      return
    }
    if (!precoCusto || precoCusto <= 0) {
      feedback.textContent = "Preço de custo deve ser maior que zero."
      feedback.style.color = "#ef4444"
      return
    }

    const itemData = {
      descricao,
      categoria_id:  form.querySelector("[name='item[categoria_id]']").value,
      fabricante_id: form.querySelector("[name='item[fabricante_id]']").value,
      fornecedor_id: form.querySelector("[name='item[fornecedor_id]']").value,
      ncm:           form.querySelector("[name='item[ncm]']").value,
      preco_custo:   precoCusto,
      preco_venda:   parseFloat(form.querySelector("[name='item[preco_venda]']").value) || precoCusto,
    }

    this.addNewItemToCart(itemData)
    this.closeNovoItemModal()
  }

  addNewItemToCart(itemData) {
    const index = Date.now()
    const prefix = `compra[itens_compra_attributes][${index}]`
    const itemPrefix = `${prefix}[item_attributes]`

    const row = document.createElement("tr")
    row.className = "cart-row"
    row.innerHTML = `
      <td class="cart-col-search">
        ${this.#hiddenField(`${itemPrefix}[descricao]`, itemData.descricao)}
        ${this.#hiddenField(`${itemPrefix}[categoria_id]`, itemData.categoria_id)}
        ${this.#hiddenField(`${itemPrefix}[fabricante_id]`, itemData.fabricante_id)}
        ${this.#hiddenField(`${itemPrefix}[fornecedor_id]`, itemData.fornecedor_id)}
        ${this.#hiddenField(`${itemPrefix}[ncm]`, itemData.ncm)}
        ${this.#hiddenField(`${itemPrefix}[preco_custo]`, itemData.preco_custo)}
        ${this.#hiddenField(`${itemPrefix}[preco_venda]`, itemData.preco_venda)}
        ${this.#hiddenField(`${itemPrefix}[quantidade_estoque]`, "0")}
        <span class="form-input cart-select" style="display:flex;align-items:center;background:#f9fafb;cursor:default;">
          ${itemData.descricao} <em style="margin-left:8px;font-size:0.75rem;color:#6b7280;">(novo produto)</em>
        </span>
      </td>
      <td>
        <input type="number" name="${prefix}[quantidade]" value="1" min="1"
               class="form-input cart-input"
               data-action="input->compra#updateSubtotal" />
      </td>
      <td>
        <input type="number" name="${prefix}[preco_unitario]" value="${itemData.preco_custo.toFixed(2)}"
               step="0.01" min="0" class="form-input cart-input cart-price" readonly />
      </td>
      <td class="cart-subtotal">R$ 0,00</td>
      <td class="cart-col-action">
        <button type="button" class="btn-remove-item" data-action="click->compra#removeItem" title="Remover">✕</button>
      </td>
    `
    this.itemsBodyTarget.appendChild(row)
    this.recalcRow(row)
  }

  #hiddenField(name, value) {
    return `<input type="hidden" name="${name}" value="${value ?? ""}">`
  }

  // ---- Helpers ----

  recalcRow(row) {
    const qty = parseFloat(row.querySelector("input[name*='quantidade']")?.value) || 0
    const price = parseFloat(row.querySelector("input[name*='preco_unitario']")?.value) || 0
    const subtotalEl = row.querySelector(".cart-subtotal")
    if (subtotalEl) subtotalEl.textContent = this.formatCurrency(qty * price)
    this.updateTotal()
  }

  updateTotal() {
    let total = 0
    this.itemsBodyTarget.querySelectorAll("tr").forEach(row => {
      if (row.style.display === "none") return
      const qty = parseFloat(row.querySelector("input[name*='quantidade']")?.value) || 0
      const price = parseFloat(row.querySelector("input[name*='preco_unitario']")?.value) || 0
      total += qty * price
    })
    this.totalTarget.textContent = this.formatCurrency(total)
  }

  findRowWithItem(itemId, excludeRow) {
    let found = null
    this.itemsBodyTarget.querySelectorAll("tr").forEach(row => {
      if (row === excludeRow || row.style.display === "none") return
      const hidden = row.querySelector("input[name*='item_id']")
      if (hidden && hidden.value == itemId) found = row
    })
    return found
  }

  formatCurrency(value) {
    return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
  }
}
