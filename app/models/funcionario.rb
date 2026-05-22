class Funcionario < ApplicationRecord
  # Include default devise modules. Others available are:
  # :confirmable, :lockable, :timeoutable, :trackable and :omniauthable
  devise :database_authenticatable, :registerable,
         :recoverable, :rememberable, :validatable
  belongs_to :cargo

  # 1. Limpa os espaços invisíveis no início e no fim dos três campos simultaneamente
  normalizes :nome, :cpf, :telefone, with: ->(valor) { valor.strip }

  # 2. Bloqueia o salvamento se qualquer um deles estiver vazio
  validates :nome, :cpf, :telefone, presence: true

  # 3. Exige que o telefone contenha APENAS números do começo ao fim
  validates :telefone, format: { 
    with: /\A[0-9]+\z/, 
    message: "deve conter apenas números (sem espaços ou traços)" 
  }
end
