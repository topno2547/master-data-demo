# This file is auto-generated from the current state of the database. Instead
# of editing this file, please use the migrations feature of Active Record to
# incrementally modify your database, and then regenerate this schema definition.
#
# This file is the source Rails uses to define your schema when running `bin/rails
# db:schema:load`. When creating a new database, `bin/rails db:schema:load` tends to
# be faster and is potentially less error prone than running all of your
# migrations from scratch. Old migrations may fail to apply correctly if those
# migrations use external dependencies or application code.
#
# It's strongly recommended that you check this file into your version control system.

ActiveRecord::Schema[8.1].define(version: 2026_12_04_090000) do
  create_table "master_items", force: :cascade do |t|
    t.string "code", null: false
    t.string "name", null: false
    t.boolean "active", default: true, null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index "LOWER(TRIM(code))", name: "index_master_items_on_normalized_code", unique: true
    t.check_constraint "active IN (0, 1)", name: "master_items_active_boolean"
    t.check_constraint "code = TRIM(code) AND name = TRIM(name)", name: "master_items_trimmed_fields"
    t.check_constraint "length(trim(code)) > 0 AND length(code) <= 20", name: "master_items_code_length"
    t.check_constraint "length(trim(name)) > 0 AND length(name) <= 100", name: "master_items_name_length"
  end
end
