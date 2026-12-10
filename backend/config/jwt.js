function getJwtSecret() {
  const secret = process.env.JWT_SECRET
  if (!secret || secret.length < 32) {
    throw new Error('JWT_SECRET must be configured with at least 32 characters.')
  }
  return secret
}

function getJwtExpiration() {
  return process.env.JWT_EXPIRES_IN || '1d'
}

module.exports = { getJwtExpiration, getJwtSecret }
