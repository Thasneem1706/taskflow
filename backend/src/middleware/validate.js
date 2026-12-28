import { ApiError } from '../utils/ApiError.js';

/**
 * Validates parts of the request and puts the parsed values on `req.validated`.
 * @param {{ params?: import('zod').ZodType, query?: import('zod').ZodType, body?: import('zod').ZodType }} schemas
 */
export function validate(schemas) {
  return (req, _res, next) => {
    const validated = {};
    const details = [];

    for (const [source, schema] of Object.entries(schemas)) {
      const result = schema.safeParse(req[source] ?? {});
      if (result.success) {
        validated[source] = result.data;
      } else {
        for (const issue of result.error.issues) {
          details.push({ field: issue.path.join('.') || source, message: issue.message });
        }
      }
    }

    if (details.length > 0) throw new ApiError(400, 'Validation failed', details);
    req.validated = validated;
    next();
  };
}
