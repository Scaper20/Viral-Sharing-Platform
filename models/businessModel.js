const mongoose = require('mongoose');

/**
 * Business model representing a company profile on the platform.
 */
const businessSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true, // One business per user for now
    },
    name: {
      type: String,
      required: [true, 'Please add a business name'],
      trim: true,
      maxlength: [100, 'Name cannot be more than 100 characters'],
    },
    description: {
      type: String,
      required: [true, 'Please add a description'],
      maxlength: [500, 'Description cannot be more than 500 characters'],
    },
    website: {
      type: String,
      match: [
        /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/,
        'Please use a valid URL with HTTP or HTTPS',
      ],
    },
    logo: {
      type: String,
      default: 'no-photo.jpg',
    },
    category: {
      type: String,
      required: [true, 'Please select a category'],
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    address: String,
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Business', businessSchema);
