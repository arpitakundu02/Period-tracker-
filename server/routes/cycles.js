const express = require('express');
const router = express.Router();
const CycleEntry = require('../models/CycleEntry');
const User = require('../models/User');
const { protect, checkOwnership } = require('../middleware/auth');

// Helper function to calculate cycle day
const calculateCycleDay = (lastPeriodDate, currentDate, cycleLength) => {
  const last = new Date(lastPeriodDate);
  const current = new Date(currentDate);
  const diffDays = Math.floor((current - last) / (1000 * 60 * 60 * 24));
  return ((diffDays % cycleLength) + cycleLength) % cycleLength + 1;
};

// Helper function to determine phase
const getPhase = (cycleDay, periodLength) => {
  if (cycleDay <= periodLength) return 'period';
  if (cycleDay <= 13) return 'follicular';
  if (cycleDay === 14) return 'ovulation';
  return 'luteal';
};

// @route   GET /api/cycles
// @desc    Get all cycle entries for user
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const { startDate, endDate, phase, limit = 30, page = 1 } = req.query;

    let query = { user: req.user.id };

    // Date range filter
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    // Phase filter
    if (phase) {
      query.phase = phase;
    }

    const entries = await CycleEntry.find(query)
      .sort({ date: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await CycleEntry.countDocuments(query);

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
      error: 'Server error fetching cycle entries'
    });
  }
});

// @route   GET /api/cycles/today
// @desc    Get today's cycle info
// @access  Private
router.get('/today', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    if (!user.cycleSettings.lastPeriodDate) {
      return res.status(200).json({
        success: true,
        data: {
          cycleDay: null,
          phase: null,
          message: 'Please set your last period date in settings'
        }
      });
    }

    const cycleDay = calculateCycleDay(
      user.cycleSettings.lastPeriodDate,
      new Date(),
      user.cycleSettings.averageCycleLength
    );

    const phase = getPhase(cycleDay, user.cycleSettings.averagePeriodLength);

    // Get today's entry if exists
    const todayEntry = await CycleEntry.findOne({
      user: req.user.id,
      date: {
        $gte: new Date(new Date().setHours(0, 0, 0, 0)),
        $lt: new Date(new Date().setHours(23, 59, 59, 999))
      }
    });

    // Calculate next period and ovulation dates
    const lastPeriod = new Date(user.cycleSettings.lastPeriodDate);
    const nextPeriod = new Date(lastPeriod);
    nextPeriod.setDate(nextPeriod.getDate() + user.cycleSettings.averageCycleLength);

    const ovulation = new Date(lastPeriod);
    ovulation.setDate(ovulation.getDate() + 14);

    res.status(200).json({
      success: true,
      data: {
        cycleDay,
        phase,
        todayEntry,
        nextPeriod: nextPeriod.toISOString(),
        ovulation: ovulation.toISOString(),
        cycleLength: user.cycleSettings.averageCycleLength,
        periodLength: user.cycleSettings.averagePeriodLength
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   GET /api/cycles/stats
// @desc    Get cycle statistics
// @access  Private
router.get('/stats', protect, async (req, res) => {
  try {
    const stats = await CycleEntry.getCycleStats(req.user.id);
    
    // Get last 6 months of data
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const recentEntries = await CycleEntry.find({
      user: req.user.id,
      date: { $gte: sixMonthsAgo }
    }).sort({ date: 1 });

    // Calculate mood trends
    const moodCounts = {};
    recentEntries.forEach(entry => {
      entry.moods.forEach(mood => {
        moodCounts[mood] = (moodCounts[mood] || 0) + 1;
      });
    });

    res.status(200).json({
      success: true,
      data: {
        ...stats,
        moodCounts,
        totalEntries: recentEntries.length
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server error fetching statistics'
    });
  }
});

// @route   POST /api/cycles
// @desc    Create a cycle entry
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    // Calculate cycle day and phase
    let cycleDay = req.body.cycleDay;
    let phase = req.body.phase;

    if (user.cycleSettings.lastPeriodDate && !cycleDay) {
      cycleDay = calculateCycleDay(
        user.cycleSettings.lastPeriodDate,
        req.body.date || new Date(),
        user.cycleSettings.averageCycleLength
      );
      phase = getPhase(cycleDay, user.cycleSettings.averagePeriodLength);
    }

    const entry = await CycleEntry.create({
      ...req.body,
      user: req.user.id,
      cycleDay,
      phase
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

// @route   GET /api/cycles/:id
// @desc    Get single cycle entry
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const entry = await CycleEntry.findOne({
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

// @route   PUT /api/cycles/:id
// @desc    Update cycle entry
// @access  Private
router.put('/:id', protect, async (req, res) => {
  try {
    let entry = await CycleEntry.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!entry) {
      return res.status(404).json({
        success: false,
        error: 'Entry not found'
      });
    }

    entry = await CycleEntry.findByIdAndUpdate(req.params.id, req.body, {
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

// @route   DELETE /api/cycles/:id
// @desc    Delete cycle entry
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const entry = await CycleEntry.findOne({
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
