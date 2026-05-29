class ComprasController < ApplicationController
  before_action :authenticate_funcionario!
  before_action :set_compra, only: %i[ show destroy ]
  before_action :load_collections, only: %i[ new create ]

  # Bloqueia a página de listagem se não puder visualizar
  before_action -> { verificar_permissao(:visualizar_compras) }, only: [:index, :show]
  before_action -> { verificar_permissao(:criar_compras) },     only: [:new, :create]
  before_action -> { verificar_permissao(:excluir_compras) },   only: [:destroy]

  def index
    @compras = Compra.includes(:fornecedor, itens_compra: :item).order(created_at: :desc)
  end

  def show
    @itens_compra = @compra.itens_compra.includes(:item)
    @total = @itens_compra.sum { |ic| ic.quantidade * ic.preco_unitario }
  end

  def new
    @compra = Compra.new
    @compra.itens_compra.build
  end

  def create
    @compra = Compra.new(compra_params)
    @compra.valor_total = calcular_total(@compra.itens_compra)

    saved = ApplicationRecord.transaction do
      @compra.save! && registrar_movimentacoes_entrada(@compra.itens_compra)
    rescue ActiveRecord::RecordInvalid
      false
    end

    if saved
      redirect_to @compra, notice: "Compra registrada com sucesso."
    else
      render :new, status: :unprocessable_entity
    end
  end

  def destroy
    @compra.destroy!
    redirect_to compras_path, notice: "Compra excluída.", status: :see_other
  end

  private

  def set_compra
    @compra = Compra.find(params.expect(:id))
  end

  def load_collections
    @fornecedores = Fornecedor.order(:nome)
    @itens = Item.order(:descricao)
  end

  def compra_params
    params.require(:compra).permit(
      :fornecedor_id, :data_vencimento, :status,
      itens_compra_attributes: [
        :id, :item_id, :quantidade, :preco_unitario, :_destroy,
        item_attributes: [ :descricao, :categoria_id, :fabricante_id, :fornecedor_id, :ncm,
                           :preco_custo, :preco_venda, :quantidade_estoque ]
      ]
    )
  end

  def calcular_total(itens)
    itens.sum { |ic| (ic.quantidade || 0) * (ic.preco_unitario || 0) }
  end

  def registrar_movimentacoes_entrada(itens)
    itens.each do |ic|
      ic.item.increment!(:quantidade_estoque, ic.quantidade)
      MovimentacaoEstoque.create!(
        item_id:        ic.item_id,
        compra_id:      @compra.id,
        funcionario_id: current_funcionario.id,
        quantidade:     ic.quantidade,
        tipo:           :entrada,
        motivo:         "item comprado",
        data:           Time.current
      )
    end
    true
  end

end
