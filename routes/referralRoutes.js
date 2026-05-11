const express = require('express');
const router = express.Router();
const {
  getLink,
  handleRedirect,
  trackPixel,
  handleWebhook,
} = require('../controllers/referralController');

const { protect } = require('../middlewares/authMiddleware');

/**
 * @openapi
 * /api/referrals/link/{campaignId}:
 *   get:
 *     tags: [Referrals]
 *     summary: Generate unique referral link
 */
router.get('/link/:campaignId', protect, getLink);

/**
 * @openapi
 * /api/referrals/pixel/{code}:
 *   get:
 *     tags: [Referrals]
 *     summary: Tracking pixel for conversions
 */
router.get('/pixel/:code', trackPixel);

/**
 * @openapi
 * /api/referrals/webhook:
 *   post:
 *     tags: [Referrals]
 *     summary: External conversion webhook
 */
router.post('/webhook', handleWebhook);

/**
 * Public Redirect Route
 * (Usually mounted at root or /r/)
 */
// router.get('/r/:code', handleRedirect); // Will be mounted in app.js for cleaner URLs

module.exports = router;
