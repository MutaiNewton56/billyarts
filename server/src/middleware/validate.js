// Validates req.body / req.query / req.params with a zod schema and replaces it with the parsed value.
export const validate = (schema, where = 'body') => (req, _res, next) => {
  const parsed = schema.parse(req[where] ?? {}); // ZodError → 400 in errorHandler
  if (where === 'query') req.validQuery = parsed; // req.query is read-only in Express 5
  else req[where] = parsed;
  next();
};
