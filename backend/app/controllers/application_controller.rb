class ApplicationController < ActionController::API
  rescue_from ActionController::ParameterMissing,
              with: :render_missing_parameter

  rescue_from ActionDispatch::Http::Parameters::ParseError,
              with: :render_invalid_json

  private

  def render_api_error(code:, message:, status:, fields: {})
    render json: {
      error: {
        code: code,
        message: message,
        fields: fields
      }
    }, status: status
  end

  def render_missing_parameter(error)
    render_api_error(
      code: "missing_parameter",
      message: error.message,
      status: :bad_request
    )
  end

  def render_invalid_json(_error)
    render_api_error(
      code: "invalid_json",
      message: "Request body contains invalid JSON",
      status: :bad_request
    )
  end
end
