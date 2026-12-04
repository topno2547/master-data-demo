class MasterItem < ApplicationRecord
  validates :code,
            presence: true,
            length: { maximum: 20 },
            uniqueness: { case_sensitive: false }

  validates :name,
            presence: true,
            length: { maximum: 100 }

  validates :active,
            inclusion: { in: [ true, false ] }

  before_validation :normalize_fields

  private

  def normalize_fields
    self.code = code.strip if code.present?
    self.name = name.strip if name.present?
  end
end
