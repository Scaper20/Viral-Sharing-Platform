const mongoose = require('mongoose');

/**
 * Milestone reward schema.
 */
const milestoneSchema = new mongoose.Schema({
  referralsRequired: {
    type: Number,
    required: true,
  },
  rewardDescription: {
    type: String,
    required: true,
  },
});

/**
 * Campaign model representing a marketing initiative by a business.
 */
const campaignSchema = new mongoose.Schema(
  {
    business: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Business',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Please add a campaign title'],
      trim: true,
      maxlength: [100, 'Title cannot be more than 100 characters'],
    },
    description: {
      type: String,
      required: [true, 'Please add a description'],
    },
    offer: {
      type: String,
      required: [true, 'Please specify the primary offer'],
    },
    milestones: [milestoneSchema],
    geoTargeting: {
      type: [String], // Array of country codes (e.g., ['US', 'CA'])
      default: ['Anywhere'],
    },
    budget: {
      total: {
        type: Number,
        required: [true, 'Please add a total budget'],
      },
      used: {
        type: Number,
        default: 0,
      },
    },
    status: {
      type: String,
      enum: ['draft', 'active', 'paused', 'ended'],
      default: 'draft',
    },
    startDate: {
      type: Date,
      default: Date.now,
    },
    endDate: Date,
  },
  {
    timestamps: true,
  }
);

/**
 * Middleware to auto-pause campaign if budget is exhausted.
 */
campaignSchema.pre('save', function (next) {
  if (this.budget.used >= this.budget.total && this.status === 'active') {
    this.status = 'paused';
    console.log(`\x1b[33m%s\x1b[0m`, `⚠ Campaign "${this.title}" auto-paused due to budget exhaustion.`);
  }
  next();
});

module.exports = mongoose.model('Campaign', campaignSchema);
