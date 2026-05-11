const Campaign = require('../models/campaignModel');
const Business = require('../models/businessModel');

/**
 * Service to handle business logic for Campaigns.
 */
class CampaignService {
  /**
   * Create a new campaign for a business.
   * Ensures the business is approved before allowing campaign creation.
   */
  async createCampaign(businessId, campaignData) {
    const business = await Business.findOne({ user: businessId });

    if (!business) {
      throw new Error('Business profile not found. Please create one first.');
    }

    if (business.status !== 'approved') {
      throw new Error('Business profile is not yet approved by an admin.');
    }

    campaignData.business = business._id;
    return await Campaign.create(campaignData);
  }

  /**
   * Update an existing campaign.
   * Handles ownership checks and budget validation.
   */
  async updateCampaign(campaignId, userId, updateData, userRole) {
    let campaign = await Campaign.findById(campaignId).populate('business');

    if (!campaign) {
      throw new Error('Campaign not found');
    }

    // Direct check: User owns the business that owns the campaign
    const isOwner = campaign.business.user.toString() === userId.toString();
    const isAdmin = userRole === 'admin';

    if (!isOwner && !isAdmin) {
      throw new Error('Not authorized to update this campaign');
    }

    return await Campaign.findByIdAndUpdate(campaignId, updateData, {
      new: true,
      runValidators: true,
    });
  }

  /**
   * Delete a campaign.
   */
  async deleteCampaign(campaignId, userId, userRole) {
    const campaign = await Campaign.findById(campaignId).populate('business');

    if (!campaign) {
      throw new Error('Campaign not found');
    }

    const isOwner = campaign.business.user.toString() === userId.toString();
    const isAdmin = userRole === 'admin';

    if (!isOwner && !isAdmin) {
      throw new Error('Not authorized to delete this campaign');
    }

    await Campaign.findByIdAndDelete(campaignId);
    return true;
  }
}

module.exports = new CampaignService();
