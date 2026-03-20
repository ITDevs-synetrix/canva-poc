const express = require('express');
const router = express.Router();
const canvaService = require('../services/canvaService');
const { requireAuth, attachToken } = require('../middleware/auth');

// Apply auth middleware to all routes
router.use(requireAuth);
router.use(attachToken);

/**
 * @route   POST /autofill
 * @desc    Create autofill job
 */
router.post('/', async (req, res) => {
  try {
    const { brand_template_id, data, title } = req.body;

    if (!brand_template_id || !data) {
      return res.status(400).json({
        error: 'brand_template_id and data are required'
      });
    }

    const autofillData = {
      brand_template_id,
      data
    };

    if (title) {
      autofillData.title = title;
    }

    const job = await canvaService.createAutofill(req.accessToken, autofillData);
    res.json(job);
  } catch (error) {
    console.error('Create autofill error:', error);
    res.status(error.status || 500).json({
      error: error.message || 'Failed to create autofill job',
      details: error.details
    });
  }
});

/**
 * @route   GET /autofill/:id
 * @desc    Get autofill job status
 */
router.get('/:id', async (req, res) => {
  try {
    const job = await canvaService.getAutofillJob(req.accessToken, req.params.id);
    res.json(job);
  } catch (error) {
    console.error('Get autofill job error:', error);
    res.status(error.status || 500).json({
      error: error.message || 'Failed to fetch autofill job',
      details: error.details
    });
  }
});

module.exports = router;
