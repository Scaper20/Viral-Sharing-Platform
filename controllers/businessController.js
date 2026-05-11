const Business = require('../models/businessModel');

/**
 * @desc    Create business profile
 * @route   POST /api/business
 * @access  Private (Business Role)
 */
const createBusiness = async (req, res, next) => {
  try {
    // Add user to req.body
    req.body.user = req.user.id;

    // Check for existing business for this user
    const existingBusiness = await Business.findOne({ user: req.user.id });

    if (existingBusiness) {
      res.status(400);
      throw new Error(`The user with ID ${req.user.id} has already created a business profile`);
    }

    const business = await Business.create(req.body);

    res.status(201).json({
      success: true,
      data: business,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get current user's business profile
 * @route   GET /api/business/me
 * @access  Private (Business Role)
 */
const getMyBusiness = async (req, res, next) => {
  try {
    const business = await Business.findOne({ user: req.user.id });

    if (!business) {
      res.status(404);
      throw new Error('No business profile found for this user');
    }

    res.status(200).json({
      success: true,
      data: business,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update business profile
 * @route   PUT /api/business/profile
 * @access  Private (Business Role)
 */
const updateBusiness = async (req, res, next) => {
  try {
    let business = await Business.findOne({ user: req.user.id });

    if (!business) {
      res.status(404);
      throw new Error('No business profile found to update');
    }

    // If file is uploaded, update logo URL
    if (req.file) {
      req.body.logo = req.file.path;
    }

    business = await Business.findOneAndUpdate({ user: req.user.id }, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      data: business,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all businesses (for admin review)
 * @route   GET /api/business
 * @access  Private (Admin)
 */
const getAllBusinesses = async (req, res, next) => {
  try {
    const businesses = await Business.find().populate('user', 'name email');

    res.status(200).json({
      success: true,
      count: businesses.length,
      data: businesses,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Approve or reject a business
 * @route   PUT /api/business/:id/approve
 * @access  Private (Admin)
 */
const approveBusiness = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!['approved', 'rejected', 'pending'].includes(status)) {
      res.status(400);
      throw new Error('Invalid status provided');
    }

    const business = await Business.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!business) {
      res.status(404);
      throw new Error('Business not found');
    }

    res.status(200).json({
      success: true,
      data: business,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createBusiness,
  getMyBusiness,
  updateBusiness,
  getAllBusinesses,
  approveBusiness,
};
