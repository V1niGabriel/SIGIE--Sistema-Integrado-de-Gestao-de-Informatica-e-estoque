class Cargo < ApplicationRecord
  has_many :funcionarios, dependent: :restrict_with_error
end
