const Referral = require('../models/referralModel');
const ReferralLog = require('../models/referralLogModel');
const Reward = require('../models/rewardModel');
const Campaign = require('../models/campaignModel');

/**
 * Service to handle referral logic, tracking, and rewards.
 */
class ReferralService {
  /**
   * Get or create a unique referral link for a user and campaign.
   */
  async getReferralLink(userId, campaignId) {
    let referral = await Referral.findOne({ referrer: userId, campaign: campaignId });

    if (!referral) {
      referral = await Referral.create({
        referrer: userId,
        campaign: campaignId,
      });
    }

    return referral;
  }

  /**
   * Record a click or hit.
   * Handles duplicate detection to prevent simple click-fraud.
   */
  async recordHit(code, type, metadata) {
    const referral = await Referral.findOne({ code }).populate('campaign');
    if (!referral) return null;

    // Check for duplicate hits in the last 10 minutes from same IP/UserAgent
    const recentLog = await ReferralLog.findOne({
      referral: referral._id,
      ip: metadata.ip,
      userAgent: metadata.userAgent,
      type,
      createdAt: { $gt: new Date(Date.now() - 10 * 60 * 1000) },
    });

    if (recentLog) {
      console.log(`\x1b[33m%s\x1b[0m`, `⚠ Duplicate ${type} detected for code: ${code}`);
      return referral;
    }

    // Log the hit
    await ReferralLog.create({
      referral: referral._id,
      type,
      ip: metadata.ip,
      userAgent: metadata.userAgent,
    });

    // Increment count
    if (type === 'click') {
      referral.clickCount += 1;
      await referral.save();
    }

    return referral;
  }

  /**
   * Process a conversion and check for milestone rewards.
   */
  async processConversion(code, metadata) {
    const referral = await Referral.findOne({ code }).populate('campaign');
    if (!referral) throw new Error('Invalid referral code');

    // Prevent duplicate conversions from same source (very basic fraud prevention)
    const existingConversion = await ReferralLog.findOne({
      referral: referral._id,
      type: 'conversion',
      ip: metadata.ip,
      metadata: { source_id: metadata.source_id },
    });

    if (existingConversion) {
      console.log(`\x1b[33m%s\x1b[0m`, `⚠ Duplicate conversion ignored for code: ${code}`);
      return referral;
    }

    // Record conversion log
    await ReferralLog.create({
      referral: referral._id,
      type: 'conversion',
      ip: metadata.ip,
      userAgent: metadata.userAgent,
      metadata: { source_id: metadata.source_id },
    });

    // Update referral counts
    referral.conversionCount += 1;
    await referral.save();

    // Update campaign budget usage
    // (In a real app, you'd calculate the actual dollar value per conversion)
    const campaign = referral.campaign;
    campaign.budget.used += 1; // Simplified: 1 unit per conversion
    await campaign.save();

    // Check for milestones
    await this.checkMilestones(referral);

    return referral;
  }

  /**
   * Internal logic to check if milestones are met and issue rewards.
   */
  async checkMilestones(referral) {
    const campaign = await Campaign.findById(referral.campaign);
    const milestones = campaign.milestones || [];

    for (const milestone of milestones) {
      if (referral.conversionCount === milestone.referralsRequired) {
        // Create a reward record
        await Reward.create({
          user: referral.referrer,
          campaign: referral.campaign,
          referral: referral._id,
          rewardType: 'milestone',
          description: `Milestone Met: ${milestone.rewardDescription}`,
          status: 'pending',
        });
        console.log(`\x1b[32m%s\x1b[0m`, `✔ Milestone Reward issued for user ${referral.referrer}`);
      }
    }
  }
}

module.exports = new ReferralService();
