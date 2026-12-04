class NormalizeMasterItemFields < ActiveRecord::Migration[8.1]
  OLD_INDEX = "index_master_items_on_lower_code"
  NORMALIZED_INDEX = "index_master_items_on_normalized_code"
  TRIM_CONSTRAINT = "master_items_trimmed_fields"

  def up
    duplicate_codes = select_values(<<~SQL.squish)
      SELECT LOWER(TRIM(code))
      FROM master_items
      GROUP BY LOWER(TRIM(code))
      HAVING COUNT(*) > 1
    SQL

    if duplicate_codes.any?
      raise ActiveRecord::MigrationError,
            "Duplicate master item codes after trimming: #{duplicate_codes.join(', ')}"
    end

    execute <<~SQL.squish
      UPDATE master_items
      SET code = TRIM(code), name = TRIM(name)
    SQL

    remove_index :master_items, name: OLD_INDEX if index_name_exists?(:master_items, OLD_INDEX)

    add_index :master_items,
              "LOWER(TRIM(code))",
              unique: true,
              name: NORMALIZED_INDEX

    add_check_constraint :master_items,
                         "code = TRIM(code) AND name = TRIM(name)",
                         name: TRIM_CONSTRAINT
  end

  def down
    remove_check_constraint :master_items, name: TRIM_CONSTRAINT
    remove_index :master_items, name: NORMALIZED_INDEX

    add_index :master_items,
              "LOWER(code)",
              unique: true,
              name: OLD_INDEX
  end
end
