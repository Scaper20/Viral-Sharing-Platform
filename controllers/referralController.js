const referralService = require('../services/referralService');

/**
 * @desc    Get or create referral link for a campaign
 * @route   GET /api/referrals/link/:campaignId
 * @access  Private
 */
const getLink = async (req, res, next) => {
  try {
    const referral = await referralService.getReferralLink(req.user.id, req.params.campaignId);
    const link = `${req.protocol}://${req.get('host')}/r/${referral.code}`;

    res.status(200).json({
      success: true,
      data: {
        code: referral.code,
        link,
        clicks: referral.clickCount,
        conversions: referral.conversionCount,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Handle referral redirect (the primary tracking point)
 * @route   GET /r/:code
 * @access  Public
 */
const handleRedirect = async (req, res, next) => {
  try {
    const metadata = {
      ip: req.ip,
      userAgent: req.get('User-Agent'),
    };

    const referral = await referralService.recordHit(req.params.code, 'click', metadata);

    if (!referral) {
      return res.status(404).json({ success: false, message: 'Invalid referral code' });
    }

    // Redirect to the campaign offer URL or business website
    // In a real app, you'd have a 'targetUrl' on the campaign
    const targetUrl = `https://viral-sharing.com/offer?ref=${referral.code}`;
    res.redirect(targetUrl);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Pixel-based conversion tracking (returns 1x1 GIF)
 * @route   GET /api/referrals/pixel/:code
 * @access  Public
 */
const trackPixel = async (req, res, next) => {
  try {
    const metadata = {
      ip: req.ip,
      userAgent: req.get('User-Agent'),
    };

    await referralService.recordHit(req.params.code, 'pixel', metadata);

    // Return 1x1 transparent GIF
    const pixel = Buffer.from(
      'R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',
      'base64'
    );
    res.writeHead(200, {
      'Content-Type': 'image/gif',
      'Content-Length': pixel.length,
    });
    res.end(pixel);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Webhook-based conversion tracking
 * @route   POST /api/referrals/webhook
 * @access  Public (should use API Key or signature)
 */
const handleWebhook = async (req, res, next) => {
  try {
    const { code, source_id, metadata } = req.body;

    const referral = await referralService.processConversion(code, {
      ip: req.ip,
      userAgent: 'webhook-service',
      source_id,
      ...metadata,
    });

    res.status(200).json({ success: true, message: 'Conversion recorded' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getLink,
  handleRedirect,
  trackPixel,
  handleWebhook,
};
