const mongoose = require('mongoose');

/**
 * Log model to track every click/pixel hit for fraud detection and analytics.
 */
const referralLogSchema = new mongoose.Schema(
  {
    referral: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Referral',
      required: true,
    },
    type: {
      type: String,
      enum: ['click', 'pixel', 'conversion'],
      required: true,
    },
    ip: String,
    userAgent: String,
    device: {
      type: String,
      default: 'unknown',
    },
    metadata: {
      type: Map,
      of: String,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

module.exports = mongoose.model('ReferralLog', referralLogSchema);
