class Api::MasterItemsController < ApplicationController
  rescue_from ActiveRecord::RecordNotFound,
              with: :not_found

  rescue_from ActiveRecord::RecordNotUnique,
              with: :duplicate_code

  rescue_from ActionController::ParameterMissing,
              with: :bad_request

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
      render json: item.errors,
             status: 422
    end
  end

  def update
    item = MasterItem.find(params[:id])
    attributes = master_item_params
    return unless valid_active_type?(attributes)

    if item.update(attributes)
      render json: item
    else
      render json: item.errors,
             status: 422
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

    if [true, false].include?(raw[:active])
      true
    else
      render json: {
        active: ["must be a boolean"]
      }, status: 422

      false
    end
  end

  def not_found
    render json: {
      error: "Master item not found"
    }, status: :not_found
  end

  def duplicate_code
    render json: {
      code: ["has already been taken"]
    }, status: 422
  end

  def bad_request
    render json: {
      error: "Invalid request parameters"
    }, status: :bad_request
  end
end