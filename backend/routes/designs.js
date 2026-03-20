const express = require('express');
const router = express.Router();
const canvaService = require('../services/canvaService');
const { requireAuth, attachToken } = require('../middleware/auth');

// Apply auth middleware to all routes
router.use(requireAuth);
router.use(attachToken);

/**
 * @route   GET /designs
 * @desc    List all user designs
 */
router.get('/', async (req, res) => {
  try {
    const { query, ownership, sort_by, continuation } = req.query;

    const queryParams = {};
    if (query) queryParams.query = query;
    if (ownership) queryParams.ownership = ownership;
    if (sort_by) queryParams.sort_by = sort_by;
    if (continuation) queryParams.continuation = continuation;

    const designs = await canvaService.listDesigns(req.accessToken, queryParams);
    res.json(designs);
  } catch (error) {
    console.error('List designs error:', error);
    res.status(error.status || 500).json({
      error: error.message || 'Failed to fetch designs',
      details: error.details
    });
  }
});

/**
 * @route   GET /designs/:id
 * @desc    Get specific design details
 */
router.get('/:id', async (req, res) => {
  try {
    const design = await canvaService.getDesign(req.accessToken, req.params.id);
    res.json(design);
  } catch (error) {
    console.error('Get design error:', error);
    res.status(error.status || 500).json({
      error: error.message || 'Failed to fetch design',
      details: error.details
    });
  }
});

/**
 * @route   POST /designs
 * @desc    Create a new design
 */
router.post('/', async (req, res) => {
  try {
    const { asset_id, design_type, title } = req.body;

    if (!asset_id && !design_type) {
      return res.status(400).json({
        error: 'Either asset_id or design_type is required'
      });
    }

    const designData = {};
    if (asset_id) designData.asset_id = asset_id;
    if (design_type) designData.design_type = design_type;
    if (title) designData.title = title;

    const design = await canvaService.createDesign(req.accessToken, designData);
    res.json(design);
  } catch (error) {
    console.error('Create design error:', error);
    res.status(error.status || 500).json({
      error: error.message || 'Failed to create design',
      details: error.details
    });
  }
});

module.exports = router;
