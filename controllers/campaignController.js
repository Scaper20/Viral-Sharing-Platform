const campaignService = require('../services/campaignService');
const Campaign = require('../models/campaignModel');

/**
 * @desc    Get all campaigns (with advanced filtering)
 * @route   GET /api/campaigns
 * @access  Private
 */
const getCampaigns = async (req, res) => {
  res.status(200).json(res.advancedResults);
};

/**
 * @desc    Get public active campaigns
 * @route   GET /api/campaigns/public
 * @access  Public
 */
const getPublicCampaigns = async (req, res, next) => {
  try {
    const campaigns = await Campaign.find({ status: 'active' }).populate('business', 'name logo');
    res.status(200).json({
      success: true,
      count: campaigns.length,
      data: campaigns,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single campaign
 * @route   GET /api/campaigns/:id
 * @access  Private
 */
const getCampaign = async (req, res, next) => {
  try {
    const campaign = await Campaign.findById(req.params.id).populate('business');
    if (!campaign) {
      res.status(404);
      throw new Error('Campaign not found');
    }
    res.status(200).json({ success: true, data: campaign });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create campaign
 * @route   POST /api/campaigns
 * @access  Private (Business/Admin)
 */
const createCampaign = async (req, res, next) => {
  try {
    const campaign = await campaignService.createCampaign(req.user.id, req.body);
    res.status(201).json({ success: true, data: campaign });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update campaign
 * @route   PUT /api/campaigns/:id
 * @access  Private (Owner/Admin)
 */
const updateCampaign = async (req, res, next) => {
  try {
    const campaign = await campaignService.updateCampaign(
      req.params.id,
      req.user.id,
      req.body,
      req.user.role
    );
    res.status(200).json({ success: true, data: campaign });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete campaign
 * @route   DELETE /api/campaigns/:id
 * @access  Private (Owner/Admin)
 */
const deleteCampaign = async (req, res, next) => {
  try {
    await campaignService.deleteCampaign(req.params.id, req.user.id, req.user.role);
    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCampaigns,
  getPublicCampaigns,
  getCampaign,
  createCampaign,
  updateCampaign,
  deleteCampaign,
};
