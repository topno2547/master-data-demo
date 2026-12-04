require "test_helper"

class MasterItemDatabaseTest < ActiveSupport::TestCase
  test "database rejects codes that differ only by case" do
    create_directly!(code: "DB001", name: "Database One")

    assert_raises(ActiveRecord::RecordNotUnique) do
      create_directly!(code: "db001", name: "Database Duplicate")
    end
  end

  test "database rejects fields with surrounding whitespace" do
    assert_raises(ActiveRecord::StatementInvalid) do
      create_directly!(code: " DB002 ", name: "Database Two")
    end
  end

  test "database rejects a null active value" do
    assert_raises(ActiveRecord::StatementInvalid) do
      create_directly!(code: "DB003", name: "Database Three", active: nil)
    end
  end

  private

  def create_directly!(code:, name:, active: true)
    now = Time.current

    MasterItem.insert_all!([ {
      code: code,
      name: name,
      active: active,
      created_at: now,
      updated_at: now
    } ])
  end
end
