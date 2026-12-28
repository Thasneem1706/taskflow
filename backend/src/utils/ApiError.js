export class ApiError extends Error {
  /**
   * @param {number} status HTTP status code
   * @param {string} message
   * @param {{ field: string, message: string }[]} [details]
   */
  constructor(status, message, details) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}
