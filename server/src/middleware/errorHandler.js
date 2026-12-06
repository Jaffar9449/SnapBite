export function notFoundHandler(_req, res) {
  res.status(404).json({ error: 'Endpoint not found.' });
}

export function globalErrorHandler(err, _req, res, _next) {
  if (err?.type === 'entity.too.large' || err?.status === 413) {
    return res.status(413).json({
      error: 'Image exceeds the 5MB upload limit. Please use a smaller image.',
    });
  }

  if (err instanceof SyntaxError && err?.status === 400 && 'body' in err) {
    return res.status(400).json({ error: 'Invalid JSON request body.' });
  }

  const statusCode = err?.statusCode || err?.status || 500;
  const message =
    statusCode >= 500
      ? 'Something went wrong while processing your request. Please try again.'
      : err.message || 'Invalid request.';

  if (statusCode >= 500) {
    console.error('[SnapBite Error]', err);
  }

  return res.status(statusCode).json({
    error: message,
    ...(err?.code ? { code: err.code } : {}),
  });
}
