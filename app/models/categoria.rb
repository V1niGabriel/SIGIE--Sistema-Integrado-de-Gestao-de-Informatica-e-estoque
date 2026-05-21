class Categoria < ApplicationRecord
  # Uma categoria possui vários itens vinculados a ela
  has_many :itens, dependent: :restrict_with_error 
  
  # 1. Limpa os espaços no início e no fim ANTES de salvar
  normalizes :nome_categoria, with: ->(nome) { nome.strip }

  # 2. Bloqueia se estiver vazio. 
  # (No Rails, o presence: true já considera uma string cheia de espaços como VAZIA)
  validates :nome_categoria, presence: true
  
  # Opcional, mas recomendado: não deixar criar duas categorias com o mesmo nome
  validates :nome_categoria, uniqueness: { case_sensitive: false }

  # Nota: usei "restrict_with_error" em vez de "destroy" aqui. 
  # Isso é uma boa prática! Significa que o sistema não vai deixar você apagar uma Categoria se já existirem Itens cadastrados nela, 
  # evitando quebrar as suas vendas e orçamentos passados.
end
