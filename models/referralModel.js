const mongoose = require('mongoose');
const crypto = require('crypto');

/**
 * Referral model linking a User to a Campaign via a unique code.
 */
const referralSchema = new mongoose.Schema(
  {
    referrer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    campaign: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Campaign',
      required: true,
    },
    code: {
      type: String,
      unique: true,
    },
    clickCount: {
      type: Number,
      default: 0,
    },
    conversionCount: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ['active', 'archived'],
      default: 'active',
    },
  },
  {
    timestamps: true,
  }
);

// Ensure a user has only one referral code per campaign
referralSchema.index({ referrer: 1, campaign: 1 }, { unique: true });

/**
 * Generate a unique referral code before saving.
 */
referralSchema.pre('save', function (next) {
  if (!this.code) {
    this.code = crypto.randomBytes(4).toString('hex');
  }
  next();
});

module.exports = mongoose.model('Referral', referralSchema);
