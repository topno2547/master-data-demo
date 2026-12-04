class CreateMasterItems < ActiveRecord::Migration[8.1]
  def change
    create_table :master_items do |t|
      t.string :code
      t.string :name
      t.boolean :active

      t.timestamps
    end
  end
end
