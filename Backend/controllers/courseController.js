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
    previewUrl: `/preview/${slug}`,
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

/**
 * GET /api/courses/:slug
 * Public endpoint returning a single active course by slug (e.g. day-1) or day number.
 */
const getPublicCourseBySlug = async (req, res, next) => {
  try {
    await ensureDefaultCoursesSeeded();
    const raw = String(req.params?.slug || '').trim().toLowerCase();
    const dayMatch = raw.match(/^(?:day[-_]?)?([1-9]\d*)$/);

    const filter = dayMatch
      ? {
          isActive: true,
          $or: [{ slug: `day-${Number(dayMatch[1])}` }, { dayNumber: Number(dayMatch[1]) }],
        }
      : { isActive: true, slug: raw };

    const course = await Course.findOne(filter).lean();
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found.',
      });
    }

    return res.status(200).json({
      success: true,
      course: formatPublicCourse(course),
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getPublicCourses,
  getPublicCourseBySlug,
  formatPublicCourse,
};
