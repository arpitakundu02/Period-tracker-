const mongoose = require('mongoose');

const cycleEntrySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Entry must belong to a user']
  },
  date: {
    type: Date,
    required: [true, 'Please provide a date'],
    default: Date.now
  },
  cycleDay: {
    type: Number,
    required: true
  },
  phase: {
    type: String,
    enum: ['period', 'follicular', 'ovulation', 'luteal'],
    required: true
  },
  periodStatus: {
    type: String,
    enum: ['no', 'yes', 'spotting'],
    default: 'no'
  },
  flow: {
    type: String,
    enum: ['light', 'medium', 'heavy'],
    default: 'light'
  },
  moods: [{
    type: String,
    enum: ['energetic', 'tired', 'cramps', 'bloated', 'headache', 'moody', 'happy', 'sad', 'anxious', 'calm']
  }],
  symptoms: [{
    name: String,
    severity: {
      type: Number,
      min: 1,
      max: 10
    }
  }],
  notes: {
    type: String,
    maxlength: [500, 'Notes cannot exceed 500 characters'],
    trim: true
  },
  temperature: {
    type: Number,
    min: [35, 'Temperature seems too low'],
    max: [42, 'Temperature seems too high']
  },
  weight: {
    type: Number,
    min: [20, 'Weight seems too low'],
    max: [300, 'Weight seems too high']
  },
  sleepHours: {
    type: Number,
    min: 0,
    max: 24
  },
  waterIntake: {
    type: Number, // in glasses
    min: 0,
    max: 20
  },
  exercise: {
    didExercise: {
      type: Boolean,
      default: false
    },
    type: {
      type: String,
      enum: ['walking', 'running', 'yoga', 'gym', 'swimming', 'cycling', 'other']
    },
    duration: {
      type: Number, // in minutes
      min: 0,
      max: 300
    }
  },
  sexualActivity: {
    type: Boolean,
    default: false
  },
  medications: [{
    name: String,
    dosage: String,
    time: String
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for faster queries
cycleEntrySchema.index({ user: 1, date: -1 });
cycleEntrySchema.index({ user: 1, phase: 1 });
cycleEntrySchema.index({ user: 1, createdAt: -1 });

// Static method to get cycle statistics
cycleEntrySchema.statics.getCycleStats = async function(userId) {
  const stats = await this.aggregate([
    { $match: { user: mongoose.Types.ObjectId(userId) } },
    {
      $group: {
        _id: null,
        totalEntries: { $sum: 1 },
        avgMoodCount: { $avg: { $size: '$moods' } },
        periodDays: {
          $sum: { $cond: [{ $eq: ['$periodStatus', 'yes'] }, 1, 0] }
        },
        mostCommonMoods: { $push: '$moods' }
      }
    }
  ]);
  
  return stats[0] || null;
};

// Instance method to calculate phase based on cycle day
cycleEntrySchema.methods.calculatePhase = function(cycleDay, periodLength) {
  if (cycleDay <= periodLength) return 'period';
  if (cycleDay <= 13) return 'follicular';
  if (cycleDay === 14) return 'ovulation';
  return 'luteal';
};

module.exports = mongoose.model('CycleEntry', cycleEntrySchema);
