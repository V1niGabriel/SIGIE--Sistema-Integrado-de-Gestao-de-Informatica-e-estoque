class Fornecedor < ApplicationRecord
  # Um fornecedor pode fornecer vários itens (produtos)
  has_many :itens, dependent: :restrict_with_error
  
  # Validando o CNPJ para garantir que não tentem salvar algo vazio ou repetido no código também
  validates :nome, :cnpj, presence: true
  validates :cnpj, uniqueness: true

  # Limpa os espaços invisíveis no início e no fim
  normalizes :nome, :cnpj, :email, :telefone, with: ->(valor) { valor.strip }

  # Bloqueia se estiver vazio
  validates :nome, :cnpj, :email, :telefone, presence: true

  # Exige que o telefone contenha APENAS números do começo ao fim
  validates :telefone, format: { 
    with: /\A[0-9]+\z/, 
    message: "deve conter apenas números (sem espaços, traços ou letras)" 
  }

  # --- REGRAS DO CNPJ --- 

  # 1. REMOVE TUDO QUE NÃO FOR NÚMERO ANTES DE VALIDAR E SALVAR
  # Transforma "12.345.678/0001-99" em "12345678000199" automaticamente
  normalizes :cnpj, with: ->(valor) { valor.to_s.gsub(/\D/, '') }

  # 2. VALIDAÇÕES DE PRESENÇA E TAMANHO EXATO
  validates :cnpj, presence: true, length: { is: 14 }
  
  # 3. VALIDADOR MATEMÁTICO PERSONALIZADO
  validate :cnpj_deve_ser_valido

  private

  def cnpj_deve_ser_valido
    return if cnpj.blank?

    unless cnpj_valido?(cnpj)
      errors.add(:cnpj, "não é um CNPJ válido (verifique os dígitos)")
    end
  end

  # Algoritmo oficial de validação do dígito verificador do CNPJ
  def cnpj_valido?(numero)
    return false if numero.length != 14 || numero.chars.uniq.length == 1

    pesos1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]
    pesos2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]

    # Calcula primeiro dígito
    soma1 = numero[0..11].chars.map(&:to_i).zip(pesos1).map { |a, b| a * b }.sum
    digito1 = soma1 % 11 < 2 ? 0 : 11 - (soma1 % 11)

    # Calcula segundo dígito
    soma2 = numero[0..12].chars.map(&:to_i).zip(pesos2).map { |a, b| a * b }.sum
    digito2 = soma2 % 11 < 2 ? 0 : 11 - (soma2 % 11)

    numero[12..13] == "#{digito1}#{digito2}"
  end
end
