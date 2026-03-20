const express = require('express');
const router = express.Router();
const canvaService = require('../services/canvaService');
const { requireAuth, attachToken } = require('../middleware/auth');

// Apply auth middleware to all routes
router.use(requireAuth);
router.use(attachToken);

/**
 * @route   GET /templates
 * @desc    List all brand templates
 */
router.get('/', async (req, res) => {
  try {
    const { query, continuation } = req.query;

    const queryParams = {};
    if (query) queryParams.query = query;
    if (continuation) queryParams.continuation = continuation;

    const templates = await canvaService.listBrandTemplates(req.accessToken, queryParams);
    res.json(templates);
  } catch (error) {
    console.error('List templates error:', error);
    res.status(error.status || 500).json({
      error: error.message || 'Failed to fetch brand templates',
      details: error.details
    });
  }
});

/**
 * @route   GET /templates/:id
 * @desc    Get specific brand template details
 */
router.get('/:id', async (req, res) => {
  try {
    const template = await canvaService.getBrandTemplate(req.accessToken, req.params.id);
    res.json(template);
  } catch (error) {
    console.error('Get template error:', error);
    res.status(error.status || 500).json({
      error: error.message || 'Failed to fetch brand template',
      details: error.details
    });
  }
});

/**
 * @route   GET /templates/:id/dataset
 * @desc    Get brand template dataset (autofill fields)
 */
router.get('/:id/dataset', async (req, res) => {
  try {
    const dataset = await canvaService.getBrandTemplateDataset(req.accessToken, req.params.id);
    res.json(dataset);
  } catch (error) {
    console.error('Get template dataset error:', error);
    res.status(error.status || 500).json({
      error: error.message || 'Failed to fetch template dataset',
      details: error.details
    });
  }
});

module.exports = router;
