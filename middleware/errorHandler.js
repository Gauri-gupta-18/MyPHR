function notFoundHandler(req, res, next) {
  res.status(404).json({ error: `API endpoint not found: ${req.method} ${req.originalUrl}` });
}

function errorHandler(err, req, res, next) {
  console.error("Server error:", err);
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || "field";
    return res.status(409).json({ error: `An account with this ${field} already exists.` });
  }
  const status = err.status || err.statusCode || 500;
  res.status(status).json({
    error: err.message || "Something went wrong on the server. Please try again.",
  });
}

module.exports = { notFoundHandler, errorHandler };
