const express = require('express');
const router = express.Router();
const User = require('../models/User');
const CycleEntry = require('../models/CycleEntry');
const PCODEntry = require('../models/PCODEntry');
const { protect, authorize } = require('../middleware/auth');

// All routes require admin authorization
router.use(protect);
router.use(authorize('admin'));

// @route   GET /api/admin/users
// @desc    Get all users (admin)
// @access  Private/Admin
router.get('/users', async (req, res) => {
  try {
    const { page = 1, limit = 20, search, role, isActive } = req.query;

    let query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    if (role) query.role = role;
    if (isActive !== undefined) query.isActive = isActive === 'true';

    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await User.countDocuments(query);

    res.status(200).json({
      success: true,
      count: users.length,
      total,
      pages: Math.ceil(total / parseInt(limit)),
      currentPage: parseInt(page),
      data: users
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server error fetching users'
    });
  }
});

// @route   GET /api/admin/users/:id
// @desc    Get single user details (admin)
// @access  Private/Admin
router.get('/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Get user's entries count
    const cycleCount = await CycleEntry.countDocuments({ user: req.params.id });
    const pcodCount = await PCODEntry.countDocuments({ user: req.params.id });

    res.status(200).json({
      success: true,
      data: {
        user,
        stats: {
          cycleEntries: cycleCount,
          pcodEntries: pcodCount
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   PUT /api/admin/users/:id
// @desc    Update user (admin)
// @access  Private/Admin
router.put('/users/:id', async (req, res) => {
  try {
    const { role, isActive } = req.body;

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role, isActive },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server error updating user'
    });
  }
});

// @route   DELETE /api/admin/users/:id
// @desc    Delete user (admin)
// @access  Private/Admin
router.delete('/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Soft delete
    user.isActive = false;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'User deactivated successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server error deleting user'
    });
  }
});

// @route   GET /api/admin/stats
// @desc    Get admin dashboard statistics
// @access  Private/Admin
router.get('/stats', async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ isActive: true });
    const totalAdmins = await User.countDocuments({ role: 'admin', isActive: true });
    const newUsersThisMonth = await User.countDocuments({
      createdAt: { $gte: new Date(new Date().setDate(1)) },
      isActive: true
    });

    const totalCycleEntries = await CycleEntry.countDocuments();
    const totalPCODEntries = await PCODEntry.countDocuments();

    // Active users in last 7 days
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const activeUsers = await User.countDocuments({
      lastLogin: { $gte: sevenDaysAgo },
      isActive: true
    });

    // User growth by month (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const userGrowth = await User.aggregate([
      {
        $match: {
          createdAt: { $gte: sixMonthsAgo },
          isActive: true
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    res.status(200).json({
      success: true,
      data: {
        users: {
          total: totalUsers,
          admins: totalAdmins,
          newThisMonth: newUsersThisMonth,
          activeLast7Days: activeUsers
        },
        entries: {
          cycle: totalCycleEntries,
          pcod: totalPCODEntries
        },
        userGrowth
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server error fetching statistics'
    });
  }
});

// @route   GET /api/admin/entries
// @desc    Get all entries (admin)
// @access  Private/Admin
router.get('/entries', async (req, res) => {
  try {
    const { type = 'cycle', page = 1, limit = 20 } = req.query;

    let entries;
    let total;

    if (type === 'pcod') {
      entries = await PCODEntry.find()
        .populate('user', 'name email')
        .sort({ date: -1 })
        .limit(parseInt(limit))
        .skip((parseInt(page) - 1) * parseInt(limit));
      total = await PCODEntry.countDocuments();
    } else {
      entries = await CycleEntry.find()
        .populate('user', 'name email')
        .sort({ date: -1 })
        .limit(parseInt(limit))
        .skip((parseInt(page) - 1) * parseInt(limit));
      total = await CycleEntry.countDocuments();
    }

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
      error: 'Server error fetching entries'
    });
  }
});

module.exports = router;
