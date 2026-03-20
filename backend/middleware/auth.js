/**
 * Middleware to check if user is authenticated
 */
const requireAuth = (req, res, next) => {
  if (!req.session || !req.session.accessToken) {
    return res.status(401).json({
      error: 'Unauthorized',
      message: 'Please authenticate with Canva first'
    });
  }
  next();
};

/**
 * Middleware to attach access token to request
 */
const attachToken = (req, res, next) => {
  if (req.session && req.session.accessToken) {
    req.accessToken = req.session.accessToken;
    req.refreshToken = req.session.refreshToken;
  }
  next();
};

module.exports = {
  requireAuth,
  attachToken
};
