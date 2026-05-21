class Fabricante < ApplicationRecord
  # Um fabricante possui vários itens vinculados a ele
  has_many :itens, dependent: :restrict_with_error 

    # 1. Limpa os espaços no início e no fim ANTES de salvar
  normalizes :nome_marca, with: ->(nome) { nome.strip }

  # 2. Bloqueia se estiver vazio. 
  # (No Rails, o presence: true já considera uma string cheia de espaços como VAZIA)
  validates :nome_marca, presence: true
  
  # Opcional, mas recomendado: não deixar criar duas categorias com o mesmo nome
  validates :nome_marca, uniqueness: { case_sensitive: false }
  
  # Novamente usando o restrict_with_error para garantir que você não 
  # exclua sem querer um fabricante que já tenha produtos cadastrados!
end
