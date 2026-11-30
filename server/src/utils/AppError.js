/** An error with an HTTP status that is safe to show to the user. */
export class AppError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
  static badRequest(msg, details) { return new AppError(400, msg, details); }
  static unauthorized(msg = 'Please sign in.') { return new AppError(401, msg); }
  static forbidden(msg = 'You don’t have access to this.') { return new AppError(403, msg); }
  static notFound(msg = 'Not found.') { return new AppError(404, msg); }
  static conflict(msg) { return new AppError(409, msg); }
}
