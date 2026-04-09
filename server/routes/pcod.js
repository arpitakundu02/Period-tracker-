const express = require('express');
const router = express.Router();
const PCODEntry = require('../models/PCODEntry');
const { protect } = require('../middleware/auth');

// @route   GET /api/pcod
// @desc    Get all PCOD entries for user
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const { startDate, endDate, limit = 30, page = 1 } = req.query;

    let query = { user: req.user.id };

    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const entries = await PCODEntry.find(query)
      .sort({ date: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await PCODEntry.countDocuments(query);

    res.status(200).json({
      success: true,
      count: entries.length,
      total,
      pages: Math.ceil(total / parseInt(limit)),
      currentPage: parseInt(page),
      data: entries
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server error fetching PCOD entries'
    });
  }
});

// @route   GET /api/pcod/stats
// @desc    Get PCOD statistics and trends
// @access  Private
router.get('/stats', protect, async (req, res) => {
  try {
    const symptomFrequency = await PCODEntry.getSymptomFrequency(req.user.id);
    const severityTrend = await PCODEntry.getSeverityTrend(req.user.id, 30);

    // Get average severity
    const avgSeverity = await PCODEntry.aggregate([
      { $match: { user: require('mongoose').Types.ObjectId(req.user.id) } },
      {
        $group: {
          _id: null,
          avgSeverity: { $avg: '$severity' },
          totalEntries: { $sum: 1 }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: {
        symptomFrequency,
        severityTrend,
        averageSeverity: avgSeverity[0]?.avgSeverity || 0,
        totalEntries: avgSeverity[0]?.totalEntries || 0
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server error fetching statistics'
    });
  }
});

// @route   POST /api/pcod
// @desc    Create a PCOD entry
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const entry = await PCODEntry.create({
      ...req.body,
      user: req.user.id
    });

    res.status(201).json({
      success: true,
      data: entry
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      return res.status(400).json({
        success: false,
        error: 'Validation Error',
        messages
      });
    }
    res.status(500).json({
      success: false,
      error: 'Server error creating entry'
    });
  }
});

// @route   GET /api/pcod/:id
// @desc    Get single PCOD entry
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const entry = await PCODEntry.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!entry) {
      return res.status(404).json({
        success: false,
        error: 'Entry not found'
      });
    }

    res.status(200).json({
      success: true,
      data: entry
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   PUT /api/pcod/:id
// @desc    Update PCOD entry
// @access  Private
router.put('/:id', protect, async (req, res) => {
  try {
    let entry = await PCODEntry.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!entry) {
      return res.status(404).json({
        success: false,
        error: 'Entry not found'
      });
    }

    entry = await PCODEntry.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      data: entry
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server error updating entry'
    });
  }
});

// @route   DELETE /api/pcod/:id
// @desc    Delete PCOD entry
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const entry = await PCODEntry.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!entry) {
      return res.status(404).json({
        success: false,
        error: 'Entry not found'
      });
    }

    await entry.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Entry deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server error deleting entry'
    });
  }
});

module.exports = router;
