const express = require('express');
const router = express.Router();
const canvaService = require('../services/canvaService');
const crypto = require('crypto');

/**
 * @route   GET /auth/login
 * @desc    Initiate OAuth flow
 */
router.get('/login', (req, res) => {
  try {
    // Generate random state for CSRF protection
    const state = crypto.randomBytes(16).toString('hex');

    // Get authorization URL and code verifier
    const { url, codeVerifier } = canvaService.getAuthorizationUrl(state);

    // Store state and code verifier in session
    req.session.oauthState = state;
    req.session.codeVerifier = codeVerifier;

    res.json({ authUrl: url });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Failed to initiate login' });
  }
});

/**
 * @route   GET /auth/callback
 * @desc    Handle OAuth callback
 */
router.get('/callback', async (req, res) => {
  try {
    const { code, state } = req.query;

    // Verify state to prevent CSRF
    if (!state || state !== req.session.oauthState) {
      return res.status(400).json({ error: 'Invalid state parameter' });
    }

    if (!code) {
      return res.status(400).json({ error: 'Authorization code not provided' });
    }

    // Exchange code for access token
    const codeVerifier = req.session.codeVerifier;
    const tokenData = await canvaService.getAccessToken(code, codeVerifier);

    // Store tokens in session
    req.session.accessToken = tokenData.access_token;
    req.session.refreshToken = tokenData.refresh_token;
    req.session.expiresIn = tokenData.expires_in;
    req.session.tokenObtainedAt = Date.now();

    // Clear OAuth temporary data
    delete req.session.oauthState;
    delete req.session.codeVerifier;

    // Get user profile
    const userProfile = await canvaService.getUserProfile(tokenData.access_token);
    req.session.userProfile = userProfile;

    // Redirect to frontend
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:8080';
    res.redirect(`${frontendUrl}?auth=success`);
  } catch (error) {
    console.error('Callback error:', error);
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:8080';
    res.redirect(`${frontendUrl}?auth=error&message=${encodeURIComponent(error.message)}`);
  }
});

/**
 * @route   GET /auth/status
 * @desc    Check authentication status
 */
router.get('/status', (req, res) => {
  if (req.session && req.session.accessToken) {
    res.json({
      authenticated: true,
      user: req.session.userProfile || null,
      expiresAt: req.session.tokenObtainedAt + (req.session.expiresIn * 1000)
    });
  } else {
    res.json({ authenticated: false });
  }
});

/**
 * @route   POST /auth/logout
 * @desc    Logout user
 */
router.post('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to logout' });
    }
    res.json({ message: 'Logged out successfully' });
  });
});

/**
 * @route   POST /auth/refresh
 * @desc    Refresh access token
 */
router.post('/refresh', async (req, res) => {
  try {
    if (!req.session || !req.session.refreshToken) {
      return res.status(401).json({ error: 'No refresh token available' });
    }

    const tokenData = await canvaService.refreshAccessToken(req.session.refreshToken);

    // Update session with new tokens
    req.session.accessToken = tokenData.access_token;
    req.session.refreshToken = tokenData.refresh_token || req.session.refreshToken;
    req.session.expiresIn = tokenData.expires_in;
    req.session.tokenObtainedAt = Date.now();

    res.json({ message: 'Token refreshed successfully' });
  } catch (error) {
    console.error('Refresh error:', error);
    res.status(500).json({ error: 'Failed to refresh token' });
  }
});

module.exports = router;
