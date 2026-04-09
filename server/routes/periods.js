const express = require('express');
const router = express.Router();
const CycleEntry = require('../models/CycleEntry');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

// @route   GET /api/periods
// @desc    Get period history
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const periods = await CycleEntry.find({
      user: req.user.id,
      periodStatus: { $in: ['yes', 'spotting'] }
    }).sort({ date: -1 });

    res.status(200).json({
      success: true,
      count: periods.length,
      data: periods
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server error fetching period history'
    });
  }
});

// @route   GET /api/periods/predictions
// @desc    Get period predictions
// @access  Private
router.get('/predictions', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user.cycleSettings.lastPeriodDate) {
      return res.status(200).json({
        success: true,
        data: {
          message: 'Set your last period date to get predictions'
        }
      });
    }

    const lastPeriod = new Date(user.cycleSettings.lastPeriodDate);
    const cycleLength = user.cycleSettings.averageCycleLength;
    const periodLength = user.cycleSettings.averagePeriodLength;

    // Calculate next 3 predicted periods
    const predictions = [];
    for (let i = 1; i <= 3; i++) {
      const nextPeriod = new Date(lastPeriod);
      nextPeriod.setDate(nextPeriod.getDate() + (cycleLength * i));
      
      const periodEnd = new Date(nextPeriod);
      periodEnd.setDate(periodEnd.getDate() + periodLength);

      predictions.push({
        startDate: nextPeriod.toISOString(),
        endDate: periodEnd.toISOString(),
        cycleNumber: i
      });
    }

    // Calculate fertile window (around day 14)
    const fertileWindows = [];
    for (let i = 1; i <= 3; i++) {
      const ovulationDate = new Date(lastPeriod);
      ovulationDate.setDate(ovulationDate.getDate() + 14 + (cycleLength * (i - 1)));
      
      const fertileStart = new Date(ovulationDate);
      fertileStart.setDate(fertileStart.getDate() - 5);
      
      const fertileEnd = new Date(ovulationDate);
      fertileEnd.setDate(fertileEnd.getDate() + 1);

      fertileWindows.push({
        ovulationDate: ovulationDate.toISOString(),
        fertileStart: fertileStart.toISOString(),
        fertileEnd: fertileEnd.toISOString()
      });
    }

    res.status(200).json({
      success: true,
      data: {
        predictions,
        fertileWindows,
        cycleLength,
        periodLength
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server error calculating predictions'
    });
  }
});

// @route   POST /api/periods/log
// @desc    Log period entry
// @access  Private
router.post('/log', protect, async (req, res) => {
  try {
    const { date, flow, moods, notes } = req.body;

    const user = await User.findById(req.user.id);

    // Calculate cycle day
    let cycleDay = 1;
    if (user.cycleSettings.lastPeriodDate) {
      const last = new Date(user.cycleSettings.lastPeriodDate);
      const current = new Date(date);
      const diffDays = Math.floor((current - last) / (1000 * 60 * 60 * 24));
      cycleDay = ((diffDays % user.cycleSettings.averageCycleLength) + user.cycleSettings.averageCycleLength) % user.cycleSettings.averageCycleLength + 1;
    }

    const entry = await CycleEntry.create({
      user: req.user.id,
      date: new Date(date),
      cycleDay,
      phase: 'period',
      periodStatus: 'yes',
      flow: flow || 'medium',
      moods: moods || [],
      notes
    });

    res.status(201).json({
      success: true,
      data: entry
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server error logging period'
    });
  }
});

module.exports = router;
