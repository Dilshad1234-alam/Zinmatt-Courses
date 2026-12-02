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
    purchasedCourses: {
      type: [Number],
      default: [],
      validate: {
        validator: (ids) =>
          Array.isArray(ids) &&
          ids.every((id) => Number.isInteger(id) && id >= 1 && id <= 9),
        message: 'purchasedCourses must contain day numbers between 1 and 9',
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
