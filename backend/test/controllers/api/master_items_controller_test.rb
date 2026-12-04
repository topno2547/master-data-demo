require "test_helper"

class Api::MasterItemsControllerTest < ActionDispatch::IntegrationTest
  setup do
    @item = master_items(:one)

    @valid_params = {
      code: "API001",
      name: "Nissan",
      active: true
    }
  end

  # อ่านข้อมูลทั้งหมด
  test "should get index" do
    get api_master_items_url

    assert_response :success
    assert_kind_of Array, JSON.parse(response.body)
  end

  # อ่านข้อมูลรายตัว
  test "should show master item" do
    get api_master_item_url(@item)

    assert_response :success
    assert_equal @item.id, JSON.parse(response.body)["id"]
  end

  # เพิ่มข้อมูล
  test "should create master item" do
    assert_difference("MasterItem.count", 1) do
      post api_master_items_url,
        params: { master_item: @valid_params },
        as: :json
    end

    assert_response :created
  end

  # แก้ไขข้อมูล
  test "should update master item" do
    patch api_master_item_url(@item),
      params: {
        master_item: {
          name: "Toyota Thailand",
          active: false
        }
      },
      as: :json

    assert_response :success
    assert_equal "Toyota Thailand", @item.reload.name
    assert_equal false, @item.active
  end

  # ลบข้อมูล
  test "should destroy master item" do
    assert_difference("MasterItem.count", -1) do
      delete api_master_item_url(@item)
    end

    assert_response :no_content
  end

  # ไม่อนุญาตให้รหัสว่าง
  test "should reject blank code" do
    post api_master_items_url,
      params: {
        master_item: @valid_params.merge(code: "")
      },
      as: :json

    assert_response 422
  end

  # ไม่อนุญาตให้ชื่อว่าง
  test "should reject blank name" do
    post api_master_items_url,
      params: {
        master_item: @valid_params.merge(name: "")
      },
      as: :json

    assert_response 422
  end

  # ไม่อนุญาตให้รหัสซ้ำ
  test "should reject duplicate code ignoring case" do
    post api_master_items_url,
      params: {
        master_item: @valid_params.merge(
          code: @item.code.downcase
        )
      },
      as: :json

    assert_response 422

    body = JSON.parse(response.body)
    assert_equal "validation_failed", body.dig("error", "code")
    assert body.dig("error", "fields", "code").present?
  end

  # จำกัดความยาวรหัส
  test "should reject long code" do
    post api_master_items_url,
      params: {
        master_item: @valid_params.merge(code: "A" * 21)
      },
      as: :json

    assert_response 422
  end

  # จำกัดความยาวชื่อ
  test "should reject long name" do
    post api_master_items_url,
      params: {
        master_item: @valid_params.merge(name: "A" * 101)
      },
      as: :json

    assert_response 422
  end

  # ตรวจสอบประเภท Boolean
  test "should reject invalid active type" do
    post api_master_items_url,
      params: {
        master_item: @valid_params.merge(active: "abc")
      },
      as: :json

    assert_response 422

    body = JSON.parse(response.body)
    assert_equal [ "must be a boolean" ], body.dig("error", "fields", "active")
  end

  # ไม่อนุญาตให้ active เป็น null
  test "should reject null active" do
    post api_master_items_url,
      params: {
        master_item: @valid_params.merge(active: nil)
      },
      as: :json

    assert_response 422
  end

  # ตรวจสอบค่า default
  test "should default active to true" do
    post api_master_items_url,
      params: {
        master_item: {
          code: "API002",
          name: "Mazda"
        }
      },
      as: :json

    assert_response :created
    assert_equal true, JSON.parse(response.body)["active"]
  end

  # ไม่พบข้อมูล
  test "should return not found" do
    get api_master_item_url(0)

    assert_response :not_found

    body = JSON.parse(response.body)
    assert_equal "not_found", body.dig("error", "code")
  end

  test "should return JSON for a missing master item parameter" do
    post api_master_items_url,
      params: {},
      as: :json

    assert_response :bad_request

    body = JSON.parse(response.body)
    assert_equal "missing_parameter", body.dig("error", "code")
  end

  test "should return JSON for malformed JSON" do
    post api_master_items_url,
      params: '{"master_item":',
      headers: { "CONTENT_TYPE" => "application/json" }

    assert_response :bad_request

    body = JSON.parse(response.body)
    assert_equal "invalid_json", body.dig("error", "code")
  end
end
