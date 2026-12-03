const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    password: {
      type: String,
      select: false,
    },
    googleId: {
      type: String,
      sparse: true,
      trim: true,
    },
    avatar: {
      type: String,
      trim: true,
      default: '',
    },
    isEmailVerified: {
      type: Boolean,
      default: false,
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
    purchasedCourses: {
      type: [Number],
      default: [],
      validate: {
        validator: (ids) =>
          Array.isArray(ids) &&
          ids.every((id) => Number.isInteger(id) && id >= 1),
        message: 'purchasedCourses must contain positive integer day numbers',
      },
    },
    revokedCourses: {
      type: [Number],
      default: [],
      validate: {
        validator: (ids) =>
          Array.isArray(ids) &&
          ids.every((id) => Number.isInteger(id) && id >= 1),
        message: 'revokedCourses must contain positive integer day numbers',
      },
    },
    hasFullBundle: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('User', userSchema);
