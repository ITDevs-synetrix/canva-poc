const express = require('express');
const router = express.Router();
const canvaService = require('../services/canvaService');
const { requireAuth, attachToken } = require('../middleware/auth');

// Apply auth middleware to all routes
router.use(requireAuth);
router.use(attachToken);

/**
 * @route   POST /exports
 * @desc    Create export job
 */
router.post('/', async (req, res) => {
  try {
    const { design_id, format, type, pages } = req.body;

    if (!design_id) {
      return res.status(400).json({
        error: 'design_id is required'
      });
    }

    const exportData = {
      design_id,
      format: {
        type: type || format || 'pdf' // format is a nested object with type
      }
    };

    if (pages) {
      exportData.format.pages = pages;
    }

    const job = await canvaService.createExport(req.accessToken, exportData);
    res.json(job);
  } catch (error) {
    console.error('Create export error:', error);
    res.status(error.status || 500).json({
      error: error.message || 'Failed to create export job',
      details: error.details
    });
  }
});

/**
 * @route   GET /exports/:id
 * @desc    Get export job status and download URL
 */
router.get('/:id', async (req, res) => {
  try {
    const job = await canvaService.getExportJob(req.accessToken, req.params.id);
    res.json(job);
  } catch (error) {
    console.error('Get export job error:', error);
    res.status(error.status || 500).json({
      error: error.message || 'Failed to fetch export job',
      details: error.details
    });
  }
});

module.exports = router;
