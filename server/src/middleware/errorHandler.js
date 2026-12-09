// runs when no route matches
function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
}

// central place where all errors end up (anything passed to next(err))
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  // mongoose validation errors (bad url, missing name, etc.)
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ message: messages.join(', ') });
  }

  // invalid ObjectId in the url
  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid id' });
  }

  console.error(err);
  res.status(err.status || 500).json({ message: err.message || 'Something went wrong' });
}

module.exports = { notFound, errorHandler };