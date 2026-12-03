const Course = require('../models/Course');
const { ensureDefaultCoursesSeeded } = require('../utils/defaultCourses');

const formatPublicCourse = (course) => {
  const imageUrl = course.imageUrl || course.coverImage || '';
  const slug = course.slug || `day-${course.dayNumber}`;
  return {
    _id: course._id,
    id: slug,
    slug,
    dayNumber: course.dayNumber,
    dayLabel: course.dayLabel || `Day ${course.dayNumber}`,
    badgeLabel: course.badgeLabel || `DAY ${course.dayNumber} • ZINMATT`,
    title: course.title,
    shortTitle:
      course.shortTitle ||
      String(course.title || '').replace(/^Day\s+\d+\s*:\s*/i, '').trim() ||
      course.title,
    mentor: course.mentor,
    price: course.price ?? 199,
    coverImage: imageUrl,
    imageUrl,
    videoUrl: course.videoUrl || '',
    previewUrl: course.previewUrl || `/preview/${slug}`,
    description: course.description,
    topics: Array.isArray(course.topics) ? course.topics : [],
    isActive: course.isActive !== false,
  };
};

/**
 * GET /api/courses
 * Public endpoint returning active courses from MongoDB sorted by dayNumber.
 */
const getPublicCourses = async (_req, res, next) => {
  try {
    await ensureDefaultCoursesSeeded();
    const courses = await Course.find({ isActive: true })
      .sort({ dayNumber: 1, createdAt: 1 })
      .lean();

    return res.status(200).json({
      success: true,
      courses: courses.map(formatPublicCourse),
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getPublicCourses,
  formatPublicCourse,
};
