const express = require('express');
const router = express.Router();
const {
  createBusiness,
  getMyBusiness,
  updateBusiness,
  getAllBusinesses,
  approveBusiness,
} = require('../controllers/businessController');

const { protect } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');
const upload = require('../middlewares/uploadMiddleware');

/**
 * @openapi
 * /api/business:
 *   post:
 *     tags: [Business]
 *     summary: Create a business profile
 *     security: [{ bearerAuth: [] }]
 */
router.post('/', protect, authorize('business', 'admin'), createBusiness);

/**
 * @openapi
 * /api/business/me:
 *   get:
 *     tags: [Business]
 *     summary: Get current logged-in business profile
 */
router.get('/me', protect, authorize('business', 'admin'), getMyBusiness);

/**
 * @openapi
 * /api/business/profile:
 *   put:
 *     tags: [Business]
 *     summary: Update business profile & logo
 */
router.put(
  '/profile',
  protect,
  authorize('business', 'admin'),
  upload.single('logo'),
  updateBusiness
);

/**
 * @openapi
 * /api/business:
 *   get:
 *     tags: [Business]
 *     summary: Get all businesses (Admin only)
 */
router.get('/', protect, authorize('admin'), getAllBusinesses);

/**
 * @openapi
 * /api/business/{id}/approve:
 *   put:
 *     tags: [Business]
 *     summary: Approve or reject a business profile (Admin only)
 */
router.put('/:id/approve', protect, authorize('admin'), approveBusiness);

module.exports = router;
