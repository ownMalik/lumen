export function notFound(_req, res) {
  res.status(404).json({ error: 'That route does not exist.' });
}

export function errorHandler(err, _req, res, _next) {
  const status = err.status || (err.name === 'ValidationError' ? 400 : 500);
  const message = err.code === 11000
    ? 'That handle or email is already taken.'
    : err.status ? err.message : 'Something went wrong on the server.';

  if (status >= 500 && !['AI_NOT_CONFIGURED', 'AI_RATE_LIMIT'].includes(err.code)) console.error('[error]', err);
  res.status(status).json({ error: message, code: err.code || 'SERVER_ERROR' });
}

export function asyncRoute(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}
