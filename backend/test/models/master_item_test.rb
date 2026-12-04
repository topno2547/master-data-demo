require "test_helper"

class MasterItemTest < ActiveSupport::TestCase
  setup do
    @item = MasterItem.new(
      code: "TEST999",
      name: "Toyota",
      active: true
    )
  end

  test "valid master item" do
    assert @item.valid?
  end

  test "code is required" do
    @item.code = ""
    assert_not @item.valid?
  end

  test "name is required" do
    @item.name = ""
    assert_not @item.valid?
  end

  test "code cannot exceed 20 characters" do
    @item.code = "A" * 21
    assert_not @item.valid?
  end

  test "name cannot exceed 100 characters" do
    @item.name = "A" * 101
    assert_not @item.valid?
  end

  test "code must be unique ignoring case" do
    @item.save!

    duplicate = MasterItem.new(
      code: "test999",
      name: "Honda",
      active: true
    )

    assert_not duplicate.valid?
  end

  test "active cannot be nil" do
    @item.active = nil
    assert_not @item.valid?
  end

  test "active can be false" do
    @item.active = false
    assert @item.valid?
  end

  test "active defaults to true" do
    assert_equal true, MasterItem.new.active
  end
end
