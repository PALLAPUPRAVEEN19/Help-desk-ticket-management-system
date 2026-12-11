function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error)

  if (error.name === 'ValidationError') {
    const errors = Object.values(error.errors).map((item) => item.message)
    return res.status(400).json({ message: errors[0] || 'Validation failed.', errors })
  }

  if (error.name === 'CastError') {
    return res.status(400).json({ message: `Invalid value for ${error.path}.` })
  }

  if (error.name === 'BSONError') {
    return res.status(400).json({ message: 'Ticket ID is invalid.' })
  }

  if (error.code === 11000) {
    return res.status(409).json({ message: 'A ticket with this value already exists.' })
  }

  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    return res.status(400).json({ message: 'Request body must contain valid JSON.' })
  }

  const proposedStatus = error.statusCode || error.status
  const statusCode = Number.isInteger(proposedStatus) && proposedStatus >= 400 && proposedStatus <= 599
    ? proposedStatus
    : 500
  const message = statusCode >= 500 ? 'Internal server error.' : error.message
  if (statusCode >= 500) console.error(error)
  return res.status(statusCode).json({ message })
}

module.exports = errorHandler
