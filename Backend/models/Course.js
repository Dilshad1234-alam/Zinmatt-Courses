const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema(
  {
    dayNumber: {
      type: Number,
      required: [true, 'Day number is required'],
      unique: true,
      min: [1, 'Day number must be at least 1'],
    },
    slug: {
      type: String,
      required: [true, 'Course slug is required'],
      unique: true,
      trim: true,
      lowercase: true,
    },
    dayLabel: {
      type: String,
      required: [true, 'Day label is required'],
      trim: true,
    },
    badgeLabel: {
      type: String,
      trim: true,
      default: '',
    },
    title: {
      type: String,
      required: [true, 'Course title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    shortTitle: {
      type: String,
      trim: true,
      maxlength: [200, 'Short title cannot exceed 200 characters'],
      default: '',
    },
    mentor: {
      type: String,
      required: [true, 'Mentor name is required'],
      trim: true,
      maxlength: [150, 'Mentor name cannot exceed 150 characters'],
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
      max: [100000, 'Price exceeds maximum allowed limit'],
      default: 199,
    },
    coverImage: {
      type: String,
      trim: true,
      default: '',
    },
    imageUrl: {
      type: String,
      trim: true,
      default: '',
    },
    videoUrl: {
      type: String,
      trim: true,
      default: '',
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    topics: {
      type: [String],
      default: [],
    },
    previewUrl: {
      type: String,
      trim: true,
      default: '',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Course', courseSchema);
