class HardenMasterItems < ActiveRecord::Migration[8.1]
  def change
    change_column_null :master_items, :code, false
    change_column_null :master_items, :name, false

    change_column_default :master_items, :active,
                          from: nil, to: true

    change_column_null :master_items, :active, false

    add_check_constraint :master_items,
      "length(trim(code)) > 0 AND length(code) <= 20",
      name: "master_items_code_length"

    add_check_constraint :master_items,
      "length(trim(name)) > 0 AND length(name) <= 100",
      name: "master_items_name_length"

    add_check_constraint :master_items,
      "active IN (0, 1)",
      name: "master_items_active_boolean"

    add_index :master_items,
      "LOWER(TRIM(code))",
      unique: true,
      name: "index_master_items_on_lower_code"
  end
end
