import { ApiError } from '../utils/ApiError.js';

export function notFoundHandler(req, _res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.path}`));
}

// Express identifies error handlers by their four arguments.
export function errorHandler(err, _req, res, next) {
  if (res.headersSent) return next(err);

  // ApiError and body-parser errors (malformed JSON, body too large) carry a 4xx status.
  const isClientError = err.status >= 400 && err.status < 500;
  if (!isClientError) console.error(err);

  let message = 'Internal server error';
  if (err.type === 'entity.parse.failed') message = 'Request body is not valid JSON';
  else if (isClientError) message = err.message;

  res.status(isClientError ? err.status : 500).json({
    error: { message, details: err instanceof ApiError ? (err.details ?? []) : [] },
  });
}
