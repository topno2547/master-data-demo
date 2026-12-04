class Api::MasterItemsController < ApplicationController
  rescue_from ActiveRecord::RecordNotFound,
              with: :not_found

  rescue_from ActiveRecord::RecordNotUnique,
              with: :duplicate_code

  def index
    render json: MasterItem.order(:id)
  end

  def show
    render json: MasterItem.find(params[:id])
  end

  def create
    attributes = master_item_params
    return unless valid_active_type?(attributes)

    item = MasterItem.new(attributes)

    if item.save
      render json: item, status: :created
    else
      render_validation_errors(item)
    end
  end

  def update
    item = MasterItem.find(params[:id])
    attributes = master_item_params
    return unless valid_active_type?(attributes)

    if item.update(attributes)
      render json: item
    else
      render_validation_errors(item)
    end
  end

  def destroy
    item = MasterItem.find(params[:id])
    item.destroy!

    head :no_content
  end

  private

  def master_item_params
    params.require(:master_item)
          .permit(:code, :name, :active)
  end

  def valid_active_type?(attributes)
    raw = params.require(:master_item)

    return true unless raw.key?(:active)

    if [ true, false ].include?(raw[:active])
      true
    else
      render_api_error(
        code: "validation_failed",
        message: "Master item is invalid",
        status: :unprocessable_entity,
        fields: { active: [ "must be a boolean" ] }
      )

      false
    end
  end

  def not_found
    render_api_error(
      code: "not_found",
      message: "Master item not found",
      status: :not_found
    )
  end

  def duplicate_code
    render_api_error(
      code: "validation_failed",
      message: "Master item is invalid",
      status: :unprocessable_entity,
      fields: { code: [ "has already been taken" ] }
    )
  end

  def render_validation_errors(item)
    render_api_error(
      code: "validation_failed",
      message: "Master item is invalid",
      status: :unprocessable_entity,
      fields: item.errors.to_hash
    )
  end
end
