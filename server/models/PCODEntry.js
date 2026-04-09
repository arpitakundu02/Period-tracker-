const mongoose = require('mongoose');

const pcodEntrySchema = new mongoose.Schema({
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
  severity: {
    type: Number,
    required: [true, 'Please rate the severity'],
    min: [1, 'Severity must be at least 1'],
    max: [10, 'Severity cannot exceed 10']
  },
  symptoms: [{
    type: String,
    enum: [
      'irregular-periods',
      'weight-gain',
      'acne',
      'excess-hair',
      'hair-loss',
      'mood-swings',
      'fatigue',
      'insomnia',
      'pelvic-pain',
      'cravings',
      'bloating',
      'depression',
      'anxiety',
      'headaches',
      'dark-skin-patches'
    ]
  }],
  notes: {
    type: String,
    maxlength: [500, 'Notes cannot exceed 500 characters'],
    trim: true
  },
  medications: [{
    name: {
      type: String,
      required: true
    },
    dosage: String,
    frequency: String,
    taken: {
      type: Boolean,
      default: false
    }
  }],
  dietLog: {
    meals: [{
      type: {
        type: String,
        enum: ['breakfast', 'lunch', 'dinner', 'snack']
      },
      description: String,
      calories: Number
    }],
    waterIntake: {
      type: Number,
      default: 0
    },
    sugarIntake: {
      type: String,
      enum: ['low', 'moderate', 'high'],
      default: 'moderate'
    }
  },
  exerciseLog: {
    didExercise: {
      type: Boolean,
      default: false
    },
    type: String,
    duration: Number,
    intensity: {
      type: String,
      enum: ['low', 'moderate', 'high']
    }
  },
  sleepQuality: {
    type: Number,
    min: 1,
    max: 10
  },
  stressLevel: {
    type: Number,
    min: 1,
    max: 10
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
pcodEntrySchema.index({ user: 1, date: -1 });
pcodEntrySchema.index({ user: 1, severity: 1 });

// Static method to get symptom frequency
pcodEntrySchema.statics.getSymptomFrequency = async function(userId) {
  const frequency = await this.aggregate([
    { $match: { user: mongoose.Types.ObjectId(userId) } },
    { $unwind: '$symptoms' },
    {
      $group: {
        _id: '$symptoms',
        count: { $sum: 1 },
        avgSeverity: { $avg: '$severity' }
      }
    },
    { $sort: { count: -1 } }
  ]);
  
  return frequency;
};

// Static method to get severity trend
pcodEntrySchema.statics.getSeverityTrend = async function(userId, days = 30) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  
  const trend = await this.aggregate([
    {
      $match: {
        user: mongoose.Types.ObjectId(userId),
        date: { $gte: startDate }
      }
    },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
        avgSeverity: { $avg: '$severity' },
        count: { $sum: 1 }
      }
    },
    { $sort: { _id: 1 } }
  ]);
  
  return trend;
};

module.exports = mongoose.model('PCODEntry', pcodEntrySchema);
