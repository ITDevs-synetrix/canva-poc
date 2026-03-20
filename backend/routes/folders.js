const express = require('express');
const router = express.Router();
const canvaService = require('../services/canvaService');
const { requireAuth, attachToken } = require('../middleware/auth');

// Apply auth middleware to all routes
router.use(requireAuth);
router.use(attachToken);

/**
 * @route   GET /folders
 * @desc    List all folders
 */
router.get('/', async (req, res) => {
  try {
    const folders = await canvaService.listFolders(req.accessToken);
    res.json(folders);
  } catch (error) {
    console.error('List folders error:', error);
    res.status(error.status || 500).json({
      error: error.message || 'Failed to fetch folders',
      details: error.details
    });
  }
});

/**
 * @route   GET /folders/:id
 * @desc    Get specific folder details
 */
router.get('/:id', async (req, res) => {
  try {
    const folder = await canvaService.getFolder(req.accessToken, req.params.id);
    res.json(folder);
  } catch (error) {
    console.error('Get folder error:', error);
    res.status(error.status || 500).json({
      error: error.message || 'Failed to fetch folder',
      details: error.details
    });
  }
});

module.exports = router;
