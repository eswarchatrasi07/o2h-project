/* eslint-disable no-unused-vars */

/** 404 handler — must be registered after all routes. */
function notFound(req, res, next) {
  res.status(404).json({ message: `Route ${req.method} ${req.originalUrl} not found` });
}

/** Generic error handler — catches anything thrown/passed to next(err). */
function errorHandler(err, req, res, next) {
  console.error(err.stack);
  const status = err.status || 500;
  res.status(status).json({
    message: err.message || 'Internal server error',
  });
}

module.exports = { notFound, errorHandler };
