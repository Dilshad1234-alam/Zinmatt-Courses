const mongoose = require('mongoose');

const couponSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: [true, 'Coupon code is required'],
      unique: true,
      trim: true,
      uppercase: true,
      minlength: [3, 'Coupon code must be at least 3 characters'],
      maxlength: [40, 'Coupon code cannot exceed 40 characters'],
    },
    discountType: {
      type: String,
      enum: ['FULL_FREE', 'PERCENTAGE', 'FIXED'],
      default: 'FULL_FREE',
    },
    discountValue: {
      type: Number,
      required: [true, 'Discount value is required'],
      min: [0, 'Discount value cannot be negative'],
      default: 100,
    },
    applicableTo: {
      type: String,
      enum: ['ALL', 'BUNDLE', 'SINGLE_DAY'],
      default: 'ALL',
    },
    validFrom: {
      type: Date,
      default: Date.now,
    },
    expiresAt: {
      type: Date,
      required: [true, 'Coupon expiry date and time is required'],
    },
    maxUses: {
      type: Number,
      default: null,
      validate: {
        validator: (value) =>
          value === null ||
          value === undefined ||
          (Number.isInteger(value) && value >= 1),
        message: 'maxUses must be null (unlimited) or a positive whole number',
      },
    },
    usedCount: {
      type: Number,
      default: 0,
      min: [0, 'usedCount cannot be negative'],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.Mixed,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Coupon', couponSchema);
