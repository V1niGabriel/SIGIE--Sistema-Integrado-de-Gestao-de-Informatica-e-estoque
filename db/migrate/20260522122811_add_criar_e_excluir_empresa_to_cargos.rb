class AddCriarEExcluirEmpresaToCargos < ActiveRecord::Migration[8.1]
  def change
    add_column :cargos, :criar_empresa, :boolean, default: false
    add_column :cargos, :excluir_empresa, :boolean, default: false
  end
end