const express = require('express');
const router = express.Router();
const {
  getCampaigns,
  getPublicCampaigns,
  getCampaign,
  createCampaign,
  updateCampaign,
  deleteCampaign,
} = require('../controllers/campaignController');

const Campaign = require('../models/campaignModel');
const advancedQuery = require('../middlewares/advancedQuery');
const { protect } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');

/**
 * @openapi
 * /api/campaigns/public:
 *   get:
 *     tags: [Campaigns]
 *     summary: Get all active campaigns for the public
 */
router.get('/public', getPublicCampaigns);

/**
 * @openapi
 * /api/campaigns:
 *   get:
 *     tags: [Campaigns]
 *     summary: Get all campaigns with filtering and pagination
 *     security: [{ bearerAuth: [] }]
 */
router.get('/', protect, advancedQuery(Campaign, 'business'), getCampaigns);

/**
 * @openapi
 * /api/campaigns/{id}:
 *   get:
 *     tags: [Campaigns]
 *     summary: Get campaign details
 *     security: [{ bearerAuth: [] }]
 */
router.get('/:id', protect, getCampaign);

/**
 * @openapi
 * /api/campaigns:
 *   post:
 *     tags: [Campaigns]
 *     summary: Create a new campaign
 *     security: [{ bearerAuth: [] }]
 */
router.post('/', protect, authorize('business', 'admin'), createCampaign);

/**
 * @openapi
 * /api/campaigns/{id}:
 *   put:
 *     tags: [Campaigns]
 *     summary: Update a campaign
 *     security: [{ bearerAuth: [] }]
 */
router.put('/:id', protect, authorize('business', 'admin'), updateCampaign);

/**
 * @openapi
 * /api/campaigns/{id}:
 *   delete:
 *     tags: [Campaigns]
 *     summary: Delete a campaign
 *     security: [{ bearerAuth: [] }]
 */
router.delete('/:id', protect, authorize('business', 'admin'), deleteCampaign);

module.exports = router;
