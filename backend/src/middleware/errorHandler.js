export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `API endpoint not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(err, _req, res, _next) {
  console.error('[RailAssist Error]', err.message);
  if (err.code === 11000) {
    return res.status(409).json({
      success: false,
      message: 'A record with this unique identifier already exists.',
    });
  }
  const status = err.status || 500;
  return res.status(status).json({
    success: false,
    message: err.message || 'An unexpected server error occurred.',
  });
}

export function sanitizeUser(user) {
  if (!user) return null;
  const { passwordHash, ...safe } = user;
  return { ...safe, id: String(user._id || user.id) };
}
