const mongoose = require('mongoose');

const enrollmentSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email address is required'],
      trim: true,
      lowercase: true,
      index: true,
    },
    purchaseType: {
      type: String,
      enum: ['single_day', 'bundle_9_day'],
      required: [true, 'Purchase type is required'],
    },
    isBundle: {
      type: Boolean,
      default: false,
    },
    courseTitle: {
      type: String,
      trim: true,
      default: '',
    },
    dayIds: {
      type: [Number],
      required: [true, 'At least one dayId is required'],
      validate: {
        validator: (ids) =>
          Array.isArray(ids) &&
          ids.length > 0 &&
          ids.every((id) => Number.isInteger(id) && id >= 1),
        message: 'dayIds must contain valid positive day numbers',
      },
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0, 'Amount cannot be negative'],
    },
    originalAmount: {
      type: Number,
      min: [0, 'Original amount cannot be negative'],
    },
    discountAmount: {
      type: Number,
      min: [0, 'Discount amount cannot be negative'],
      default: 0,
    },
    couponCode: {
      type: String,
      trim: true,
      uppercase: true,
      default: '',
    },
    paymentMethod: {
      type: String,
      enum: ['razorpay', 'free_coupon'],
      default: 'razorpay',
    },
    razorpayOrderId: {
      type: String,
      required: [true, 'Razorpay order ID is required'],
      unique: true,
      trim: true,
    },
    razorpayPaymentId: {
      type: String,
      required: [true, 'Razorpay payment ID is required'],
      unique: true,
      trim: true,
    },
    razorpaySignature: {
      type: String,
      required: [true, 'Razorpay signature is required'],
      trim: true,
    },
    status: {
      type: String,
      enum: ['paid', 'free_coupon'],
      default: 'paid',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Enrollment', enrollmentSchema);
