const mongoose = require('mongoose');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const User = require('../models/User');
const { ensureDefaultCoursesSeeded } = require('../utils/defaultCourses');

const ALL_DAY_IDS = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const VALID_ROLES = new Set(['user', 'admin']);
const VALID_PURCHASE_TYPES = new Set(['single_day', 'bundle_9_day']);
const ENROLLMENT_COMPLETED_STATUSES = ['paid', 'free_coupon'];
const VALID_MONTH_REGEX = /^\d{4}-(0[1-9]|1[0-2])$/;
const STATS_TIMEZONE = 'Asia/Kolkata';

const getCurrentMonthKey = () => {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: STATS_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
  }).formatToParts(new Date());
  const year =
    parts.find((p) => p.type === 'year')?.value || String(new Date().getUTCFullYear());
  const month =
    parts.find((p) => p.type === 'month')?.value ||
    String(new Date().getUTCMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
};

const NORMALIZED_REVENUE_EXPR = {
  $cond: [
    {
      $and: [
        { $eq: ['$amount', 1791] },
        {
          $or: [
            { $eq: ['$isBundle', true] },
            { $eq: ['$purchaseType', 'bundle_9_day'] },
            { $gte: [{ $size: { $ifNull: ['$dayIds', []] } }, 9] },
          ],
        },
      ],
    },
    999,
    '$amount',
  ],
};

const isSafeMediaOrRouteUrl = (value) => {
  const url = String(value || '').trim();
  if (!url) return true;
  if (url.startsWith('/') && !url.startsWith('//')) return true;
  return /^https?:\/\//i.test(url);
};

const normalizeAdminCourse = (course) => {
  const imageUrl = course.imageUrl || course.coverImage || '';
  return {
    ...course,
    imageUrl,
    coverImage: imageUrl,
    videoUrl: course.videoUrl || '',
    previewUrl: course.previewUrl || `/preview/${course.slug || `day-${course.dayNumber}`}`,
  };
};

const DAY_TITLE_FALLBACK = {
  1: 'Day 1: How to Start Digital Product Selling Business',
  2: 'Day 2: E-commerce & Quick Commerce',
  3: 'Day 3: Marketplace Business',
  4: 'Day 4: How to Become a Digital Creator',
  5: 'Day 5: Google Business Profile & SMM',
  6: 'Day 6: Artificial Intelligence (AI)',
  7: 'Day 7: How to Start Freelancing & Agency',
  8: 'Day 8: How to Start Online Coaching Business',
  9: 'Day 9: Recap, Business Opportunities & Awards',
};

const escapeRegex = (value) =>
  String(value || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const sanitizeSearchTerm = (raw) =>
  typeof raw === 'string' ? raw.replace(/\s+/g, ' ').trim().slice(0, 100) : '';

const buildSearchTokens = (rawSearch) => {
  const cleaned = sanitizeSearchTerm(rawSearch).replace(/^(?:order|pay)\s*:\s*/i, '');
  if (!cleaned) return [];
  return cleaned
    .split(/\s+/)
    .map((token) => token.trim())
    .filter(Boolean)
    .slice(0, 5);
};

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(String(id || ''));

const isFullBundleEnrollment = (item) => {
  const dayIds = Array.isArray(item.dayIds) ? item.dayIds : [];
  return (
    Boolean(item.isBundle) ||
    item.purchaseType === 'bundle_9_day' ||
    dayIds.length >= 9
  );
};

const formatEnrollmentItem = (item, courseTitleMap) => {
  const dayIds = Array.isArray(item.dayIds) ? item.dayIds : [];
  const isBundle = isFullBundleEnrollment(item);
  const courseTitle = isBundle
    ? 'Bundle Courses All'
    : item.courseTitle ||
      dayIds
        .map((id) => courseTitleMap.get(id) || DAY_TITLE_FALLBACK[id] || `Day ${id}`)
        .join(', ');

  return {
    id: item._id,
    fullName: item.fullName,
    email: item.email,
    phone: item.phone,
    purchaseType: isBundle ? 'bundle_9_day' : item.purchaseType,
    isBundle,
    dayIds,
    courseTitle,
    amount: isBundle && item.amount === 1791 ? 999 : item.amount,
    couponCode: item.couponCode || '',
    paymentMethod: item.paymentMethod || 'razorpay',
    razorpayOrderId: item.razorpayOrderId,
    razorpayPaymentId: item.razorpayPaymentId,
    status: item.status,
    createdAt: item.createdAt,
  };
};

const buildCourseTitleMap = async () => {
  const courses = await Course.find({}, { dayNumber: 1, title: 1 }).lean();
  const map = new Map();
  for (const c of courses) {
    map.set(c.dayNumber, c.title);
  }
  return map;
};

const formatAdminUser = (user) => {
  const hasGoogle = Boolean(user.googleId);
  const hasPassword = Boolean(user.hasPassword);
  let authMethod = 'Email OTP';
  if (hasGoogle && hasPassword) authMethod = 'Google + Email';
  else if (hasGoogle) authMethod = 'Google';

  return {
    id: user._id,
    name: user.name,
    email: user.email,
    avatar: user.avatar || '',
    role: user.role === 'admin' ? 'admin' : 'user',
    isEmailVerified: Boolean(user.isEmailVerified),
    hasGoogle,
    authMethod,
    purchasedCourses: Array.isArray(user.purchasedCourses) ? user.purchasedCourses : [],
    hasFullBundle: Boolean(user.hasFullBundle),
    createdAt: user.createdAt,
  };
};

const validateCoursePayload = (body = {}, { isCreate = false } = {}) => {
  const updates = {};

  if (isCreate || body.dayNumber !== undefined) {
    const parsedDay = Number(body.dayNumber);
    if (!Number.isInteger(parsedDay) || parsedDay < 1 || parsedDay > 999) {
      return { error: 'Day number must be a positive whole number (1 or greater).' };
    }
    updates.dayNumber = parsedDay;
    updates.slug = `day-${parsedDay}`;
    updates.dayLabel =
      typeof body.dayLabel === 'string' && body.dayLabel.trim()
        ? body.dayLabel.trim().slice(0, 40)
        : `Day ${parsedDay}`;
    updates.badgeLabel = `DAY ${parsedDay} • ZINMATT`;
  } else if (body.dayLabel !== undefined) {
    const label = String(body.dayLabel || '').trim();
    if (!label) {
      return { error: 'Day label cannot be empty.' };
    }
    updates.dayLabel = label.slice(0, 40);
  }

  if (isCreate || body.title !== undefined) {
    const title = String(body.title || '').trim();
    if (title.length < 2 || title.length > 200) {
      return { error: 'Course title must be between 2 and 200 characters.' };
    }
    updates.title = title;
    if (body.shortTitle === undefined) {
      updates.shortTitle =
        title.replace(/^Day\s+\d+\s*:\s*/i, '').trim() || title;
    }
  }

  if (body.shortTitle !== undefined) {
    const shortTitle = String(body.shortTitle || '').trim();
    if (shortTitle.length > 200) {
      return { error: 'Short title cannot exceed 200 characters.' };
    }
    updates.shortTitle = shortTitle;
  }

  if (isCreate || body.mentor !== undefined) {
    const mentor = String(body.mentor || '').trim();
    if (mentor.length < 2 || mentor.length > 150) {
      return { error: 'Mentor name must be between 2 and 150 characters.' };
    }
    updates.mentor = mentor;
  }

  if (isCreate || body.price !== undefined) {
    const price = Number(body.price);
    if (!Number.isFinite(price) || price < 0 || price > 100000) {
      return { error: 'Price must be a valid number between 0 and 100000.' };
    }
    updates.price = Math.round(price);
  }

  if (isCreate || body.description !== undefined) {
    const description = String(body.description || '').trim();
    if (description.length < 5 || description.length > 2000) {
      return { error: 'Description must be between 5 and 2000 characters.' };
    }
    updates.description = description;
  }

  if (isCreate || body.topics !== undefined) {
    if (!Array.isArray(body.topics)) {
      return { error: 'Topics must be an array of text items.' };
    }
    const cleanTopics = body.topics
      .map((item) => String(item || '').trim())
      .filter(Boolean)
      .slice(0, 12);
    if (cleanTopics.length === 0) {
      return { error: 'At least one non-empty topic is required.' };
    }
    updates.topics = cleanTopics;
  }

  if (body.imageUrl !== undefined || body.coverImage !== undefined) {
    const imageUrl = String(
      body.imageUrl !== undefined ? body.imageUrl : body.coverImage || ''
    ).trim();
    if (!isSafeMediaOrRouteUrl(imageUrl)) {
      return {
        error: 'Image URL must start with "/", "http://", or "https://".',
      };
    }
    updates.imageUrl = imageUrl;
    updates.coverImage = imageUrl;
  } else if (isCreate) {
    updates.imageUrl = '';
    updates.coverImage = '';
  }

  if (body.videoUrl !== undefined) {
    const videoUrl = String(body.videoUrl || '').trim();
    if (!isSafeMediaOrRouteUrl(videoUrl)) {
      return {
        error: 'Video URL must start with "/", "http://", or "https://".',
      };
    }
    updates.videoUrl = videoUrl;
  } else if (isCreate) {
    updates.videoUrl = '';
  }

  if (body.previewUrl !== undefined) {
    const previewUrl = String(body.previewUrl || '').trim();
    if (!isSafeMediaOrRouteUrl(previewUrl)) {
      return {
        error: 'Preview URL must start with "/", "http://", or "https://".',
      };
    }
    updates.previewUrl = previewUrl;
  } else if (isCreate && updates.slug) {
    updates.previewUrl = `/preview/${updates.slug}`;
  }

  if (body.isActive !== undefined) {
    if (typeof body.isActive !== 'boolean') {
      return { error: 'isActive must be a boolean.' };
    }
    updates.isActive = body.isActive;
  } else if (isCreate) {
    updates.isActive = true;
  }

  if (Object.keys(updates).length === 0) {
    return { error: 'No valid course fields provided to update.' };
  }

  return { updates };
};

const validateCourseUpdatePayload = (body = {}) =>
  validateCoursePayload(body, { isCreate: false });

const validateCourseAccessPayload = (body = {}, availableDayNumbers = ALL_DAY_IDS) => {
  if (
    body.hasFullBundle !== undefined &&
    typeof body.hasFullBundle !== 'boolean'
  ) {
    return { error: 'hasFullBundle must be a boolean.' };
  }

  const normalizedAvailable = Array.from(
    new Set([...ALL_DAY_IDS, ...(availableDayNumbers || [])])
  ).sort((a, b) => a - b);

  const hasFullBundle = Boolean(body.hasFullBundle);
  let purchasedCourses = [];

  if (hasFullBundle) {
    purchasedCourses = [...normalizedAvailable];
  } else if (body.purchasedCourses !== undefined) {
    if (!Array.isArray(body.purchasedCourses)) {
      return { error: 'purchasedCourses must be an array of positive day numbers.' };
    }
    const uniqueSet = new Set();
    for (const rawId of body.purchasedCourses) {
      const num = Number(rawId);
      if (!Number.isInteger(num) || num < 1) {
        return { error: 'purchasedCourses may only contain positive integers.' };
      }
      uniqueSet.add(num);
    }
    purchasedCourses = Array.from(uniqueSet).sort((a, b) => a - b);
  }

  const revokedCourses = normalizedAvailable.filter((id) => !purchasedCourses.includes(id));

  return {
    purchasedCourses,
    revokedCourses,
    hasFullBundle:
      hasFullBundle ||
      (normalizedAvailable.length > 0 &&
        normalizedAvailable.every((id) => purchasedCourses.includes(id))),
  };
};

const REGISTERED_USER_LOOKUP_STAGES = [
  {
    $lookup: {
      from: User.collection.name,
      localField: 'email',
      foreignField: 'email',
      as: '_registeredUser',
    },
  },
  {
    $match: {
      '_registeredUser.0': { $exists: true },
    },
  },
  {
    $project: {
      _registeredUser: 0,
    },
  },
];

/**
 * GET /api/admin/stats
 */
const getStats = async (req, res, next) => {
  try {
    await ensureDefaultCoursesSeeded();

    const currentMonth = getCurrentMonthKey();
    const rawMonth = typeof req.query?.month === 'string' ? req.query.month.trim() : '';
    const requestedMonth = VALID_MONTH_REGEX.test(rawMonth) ? rawMonth : currentMonth;

    const [
      revenueAgg,
      monthlyAgg,
      registeredEnrollmentCountAgg,
      totalUsers,
      activeCourses,
      recentEnrollmentsRaw,
      courseTitleMap,
    ] = await Promise.all([
      Enrollment.aggregate([
        { $match: { status: { $in: ENROLLMENT_COMPLETED_STATUSES } } },
        ...REGISTERED_USER_LOOKUP_STAGES,
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: NORMALIZED_REVENUE_EXPR },
          },
        },
      ]),
      Enrollment.aggregate([
        {
          $match: {
            status: { $in: ENROLLMENT_COMPLETED_STATUSES },
            createdAt: { $type: 'date' },
          },
        },
        ...REGISTERED_USER_LOOKUP_STAGES,
        {
          $group: {
            _id: {
              $dateToString: {
                format: '%Y-%m',
                date: '$createdAt',
                timezone: STATS_TIMEZONE,
              },
            },
            revenue: { $sum: NORMALIZED_REVENUE_EXPR },
            enrollments: { $sum: 1 },
          },
        },
        { $sort: { _id: -1 } },
      ]),
      Enrollment.aggregate([
        { $match: { status: { $in: ENROLLMENT_COMPLETED_STATUSES } } },
        ...REGISTERED_USER_LOOKUP_STAGES,
        { $group: { _id: '$email' } },
        { $count: 'count' },
      ]),
      User.countDocuments(),
      Course.countDocuments({ isActive: true }),
      Enrollment.aggregate([
        { $match: { status: { $in: ENROLLMENT_COMPLETED_STATUSES } } },
        ...REGISTERED_USER_LOOKUP_STAGES,
        { $sort: { createdAt: -1 } },
        { $limit: 8 },
      ]),
      buildCourseTitleMap(),
    ]);

    const totalEnrollments = registeredEnrollmentCountAgg[0]?.count || 0;

    const monthlyMap = new Map();
    for (const bucket of monthlyAgg) {
      if (bucket?._id) {
        monthlyMap.set(bucket._id, {
          month: bucket._id,
          revenue: bucket.revenue || 0,
          enrollments: bucket.enrollments || 0,
        });
      }
    }
    if (!monthlyMap.has(currentMonth)) {
      monthlyMap.set(currentMonth, { month: currentMonth, revenue: 0, enrollments: 0 });
    }
    if (!monthlyMap.has(requestedMonth)) {
      monthlyMap.set(requestedMonth, { month: requestedMonth, revenue: 0, enrollments: 0 });
    }

    const monthlyBreakdown = Array.from(monthlyMap.values()).sort((a, b) =>
      b.month.localeCompare(a.month)
    );
    const selectedMonthStats = monthlyMap.get(requestedMonth) || {
      month: requestedMonth,
      revenue: 0,
      enrollments: 0,
    };

    const totalRevenue = revenueAgg[0]?.totalRevenue || 0;
    const recentEnrollments = recentEnrollmentsRaw.map((item) =>
      formatEnrollmentItem(item, courseTitleMap)
    );

    return res.status(200).json({
      success: true,
      stats: {
        totalRevenue,
        monthlyRevenue: selectedMonthStats.revenue,
        monthlyEnrollments: selectedMonthStats.enrollments,
        selectedMonth: requestedMonth,
        currentMonth,
        totalEnrollments,
        totalUsers,
        activeCourses,
      },
      monthlyBreakdown,
      recentEnrollments,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/admin/courses
 */
const getCourses = async (_req, res, next) => {
  try {
    await ensureDefaultCoursesSeeded();
    const courses = await Course.find().sort({ dayNumber: 1, createdAt: 1 }).lean();
    return res.status(200).json({
      success: true,
      courses: courses.map(normalizeAdminCourse),
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/admin/courses
 */
const createCourse = async (req, res, next) => {
  try {
    await ensureDefaultCoursesSeeded();

    const body = { ...(req.body || {}) };
    if (body.dayNumber === undefined || body.dayNumber === '') {
      const latest = await Course.findOne().sort({ dayNumber: -1 }).lean();
      body.dayNumber = (latest?.dayNumber || 0) + 1;
    }

    const validation = validateCoursePayload(body, { isCreate: true });
    if (validation.error) {
      return res.status(400).json({
        success: false,
        message: validation.error,
      });
    }

    const existing = await Course.findOne({
      $or: [
        { dayNumber: validation.updates.dayNumber },
        { slug: validation.updates.slug },
      ],
    }).lean();

    if (existing) {
      return res.status(409).json({
        success: false,
        message: `Day ${validation.updates.dayNumber} already exists. Choose a different Day number or edit the existing course.`,
      });
    }

    const created = await Course.create(validation.updates);
    return res.status(201).json({
      success: true,
      course: normalizeAdminCourse(created.toObject()),
    });
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/admin/courses/:id
 */
const updateCourse = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid course ID.',
      });
    }

    const validation = validateCourseUpdatePayload(req.body);
    if (validation.error) {
      return res.status(400).json({
        success: false,
        message: validation.error,
      });
    }

    if (validation.updates.dayNumber !== undefined) {
      const conflict = await Course.findOne({
        _id: { $ne: id },
        dayNumber: validation.updates.dayNumber,
      }).lean();
      if (conflict) {
        return res.status(409).json({
          success: false,
          message: `Day ${validation.updates.dayNumber} is already assigned to another course.`,
        });
      }
    }

    const course = await Course.findByIdAndUpdate(
      id,
      { $set: validation.updates },
      { new: true, runValidators: true }
    ).lean();

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found.',
      });
    }

    return res.status(200).json({
      success: true,
      course: normalizeAdminCourse(course),
    });
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/admin/courses/:id
 */
const deleteCourse = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid course ID.',
      });
    }

    const deleted = await Course.findByIdAndDelete(id).lean();
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Course not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: `Deleted "${deleted.title}" successfully.`,
      deletedId: id,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/admin/enrollments
 */
const getEnrollments = async (req, res, next) => {
  try {
    await ensureDefaultCoursesSeeded();
    const searchTokens = buildSearchTokens(req.query?.search);
    const rawType = typeof req.query?.purchaseType === 'string' ? req.query.purchaseType.trim() : '';

    const andConditions = [];

    if (rawType && VALID_PURCHASE_TYPES.has(rawType)) {
      if (rawType === 'bundle_9_day') {
        andConditions.push({
          $or: [
            { purchaseType: 'bundle_9_day' },
            { isBundle: true },
            { 'dayIds.8': { $exists: true } },
          ],
        });
      } else {
        andConditions.push({
          purchaseType: 'single_day',
          isBundle: { $ne: true },
          'dayIds.8': { $exists: false },
        });
      }
    }

    const courseTitleMap = await buildCourseTitleMap();

    if (searchTokens.length > 0) {
      for (const token of searchTokens) {
        const safeRegex = new RegExp(escapeRegex(token), 'i');
        const tokenOr = [
          { fullName: safeRegex },
          { email: safeRegex },
          { phone: safeRegex },
          { couponCode: safeRegex },
          { courseTitle: safeRegex },
          { razorpayOrderId: safeRegex },
          { razorpayPaymentId: safeRegex },
        ];

        if (/^bundle/i.test(token)) {
          tokenOr.push({ isBundle: true }, { purchaseType: 'bundle_9_day' });
        }

        const dayMatch = token.match(/^(?:day[-_]?)?(\d{1,3})$/i);
        if (dayMatch) {
          const parsedDay = Number(dayMatch[1]);
          if (Number.isInteger(parsedDay) && parsedDay >= 1) {
            tokenOr.push({ dayIds: parsedDay });
          }
        }

        for (const [dayNum, title] of courseTitleMap.entries()) {
          if (safeRegex.test(String(title || ''))) {
            tokenOr.push({ dayIds: dayNum });
          }
        }

        andConditions.push({ $or: tokenOr });
      }
    }

    const filter =
      andConditions.length === 1
        ? andConditions[0]
        : andConditions.length > 1
          ? { $and: andConditions }
          : {};

    const enrollmentsRaw = await Enrollment.aggregate([
      { $match: filter },
      ...REGISTERED_USER_LOOKUP_STAGES,
      { $sort: { createdAt: -1 } },
      { $limit: 250 },
    ]);

    const enrollments = enrollmentsRaw.map((item) =>
      formatEnrollmentItem(item, courseTitleMap)
    );

    return res.status(200).json({
      success: true,
      enrollments,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/admin/users
 */
const getUsers = async (req, res, next) => {
  try {
    const searchTokens = buildSearchTokens(req.query?.search);
    const rawRole = typeof req.query?.role === 'string' ? req.query.role.trim() : '';

    const andConditions = [];
    if (rawRole && VALID_ROLES.has(rawRole)) {
      andConditions.push({ role: rawRole });
    }

    if (searchTokens.length > 0) {
      for (const token of searchTokens) {
        const safeRegex = new RegExp(escapeRegex(token), 'i');
        andConditions.push({
          $or: [{ name: safeRegex }, { email: safeRegex }, { role: safeRegex }],
        });
      }
    }

    const matchStage =
      andConditions.length === 1
        ? andConditions[0]
        : andConditions.length > 1
          ? { $and: andConditions }
          : {};

    const usersRaw = await User.aggregate([
      { $match: matchStage },
      { $sort: { createdAt: -1 } },
      { $limit: 250 },
      {
        $project: {
          name: 1,
          email: 1,
          avatar: 1,
          role: 1,
          isEmailVerified: 1,
          googleId: 1,
          purchasedCourses: 1,
          hasFullBundle: 1,
          createdAt: 1,
          hasPassword: {
            $gt: [{ $strLenCP: { $ifNull: ['$password', ''] } }, 0],
          },
        },
      },
    ]);

    return res.status(200).json({
      success: true,
      users: usersRaw.map(formatAdminUser),
    });
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/admin/users/:id/access
 */
const updateUserAccess = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID.',
      });
    }

    const existingCourses = await Course.find({}, { dayNumber: 1 }).lean();
    const availableDayNumbers = existingCourses.map((c) => c.dayNumber);

    const validation = validateCourseAccessPayload(req.body, availableDayNumbers);
    if (validation.error) {
      return res.status(400).json({
        success: false,
        message: validation.error,
      });
    }

    const updatedUser = await User.findByIdAndUpdate(
      id,
      {
        $set: {
          purchasedCourses: validation.purchasedCourses,
          revokedCourses: validation.revokedCourses,
          hasFullBundle: validation.hasFullBundle,
        },
      },
      { new: true, runValidators: true }
    ).lean();

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    const withPasswordFlag = await User.aggregate([
      { $match: { _id: updatedUser._id } },
      {
        $project: {
          name: 1,
          email: 1,
          avatar: 1,
          role: 1,
          isEmailVerified: 1,
          googleId: 1,
          purchasedCourses: 1,
          hasFullBundle: 1,
          createdAt: 1,
          hasPassword: {
            $gt: [{ $strLenCP: { $ifNull: ['$password', ''] } }, 0],
          },
        },
      },
    ]);

    return res.status(200).json({
      success: true,
      user: formatAdminUser(withPasswordFlag[0] || updatedUser),
    });
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/admin/users/:id/role
 */
const updateUserRole = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID.',
      });
    }

    const nextRole = typeof req.body?.role === 'string' ? req.body.role.trim() : '';
    if (!VALID_ROLES.has(nextRole)) {
      return res.status(400).json({
        success: false,
        message: 'Role must be either "user" or "admin".',
      });
    }

    const targetUser = await User.findById(id);
    if (!targetUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    if (targetUser.role === 'admin' && nextRole === 'user') {
      const adminCount = await User.countDocuments({ role: 'admin' });
      if (adminCount <= 1) {
        const isSelf = String(targetUser._id) === String(req.user?._id);
        return res.status(400).json({
          success: false,
          message: isSelf
            ? 'Cannot revoke your own admin role because you are the last remaining admin.'
            : 'Cannot demote the last remaining admin in the system.',
        });
      }
    }

    targetUser.role = nextRole;
    await targetUser.save();

    const withPasswordFlag = await User.aggregate([
      { $match: { _id: targetUser._id } },
      {
        $project: {
          name: 1,
          email: 1,
          avatar: 1,
          role: 1,
          isEmailVerified: 1,
          googleId: 1,
          purchasedCourses: 1,
          hasFullBundle: 1,
          createdAt: 1,
          hasPassword: {
            $gt: [{ $strLenCP: { $ifNull: ['$password', ''] } }, 0],
          },
        },
      },
    ]);

    return res.status(200).json({
      success: true,
      user: formatAdminUser(withPasswordFlag[0] || targetUser),
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/admin/export
 * Returns full student or enrollment datasets for CSV download (no 250-row cap)
 */
const exportAdminData = async (req, res, next) => {
  try {
    const rawType = typeof req.query?.type === 'string' ? req.query.type.trim().toLowerCase() : 'enrollments';
    if (rawType === 'students') {
      const usersRaw = await User.aggregate([
        { $sort: { createdAt: -1 } },
        {
          $project: {
            name: 1,
            email: 1,
            avatar: 1,
            role: 1,
            isEmailVerified: 1,
            googleId: 1,
            purchasedCourses: 1,
            hasFullBundle: 1,
            createdAt: 1,
            hasPassword: {
              $gt: [{ $strLenCP: { $ifNull: ['$password', ''] } }, 0],
            },
          },
        },
      ]);

      const students = usersRaw.map(formatAdminUser);
      return res.status(200).json({
        success: true,
        type: 'students',
        count: students.length,
        students,
      });
    }

    await ensureDefaultCoursesSeeded();
    const rawMonth = typeof req.query?.month === 'string' ? req.query.month.trim() : '';
    const selectedMonth = VALID_MONTH_REGEX.test(rawMonth) ? rawMonth : '';

    const matchFilter = { status: { $in: ENROLLMENT_COMPLETED_STATUSES } };
    if (selectedMonth) {
      matchFilter.$expr = {
        $eq: [
          {
            $dateToString: {
              format: '%Y-%m',
              date: '$createdAt',
              timezone: STATS_TIMEZONE,
            },
          },
          selectedMonth,
        ],
      };
    }

    const [enrollmentsRaw, courseTitleMap] = await Promise.all([
      Enrollment.aggregate([
        { $match: matchFilter },
        ...REGISTERED_USER_LOOKUP_STAGES,
        { $sort: { createdAt: -1 } },
      ]),
      buildCourseTitleMap(),
    ]);

    const enrollments = enrollmentsRaw.map((item) =>
      formatEnrollmentItem(item, courseTitleMap)
    );

    return res.status(200).json({
      success: true,
      type: 'enrollments',
      month: selectedMonth || null,
      count: enrollments.length,
      enrollments,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/admin/enrollments/:id
 */
const deleteEnrollment = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid enrollment ID.',
      });
    }

    const deleted = await Enrollment.findByIdAndDelete(id).lean();
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Enrollment record not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: `Deleted order for "${deleted.fullName || deleted.email}" successfully.`,
      deletedId: id,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getStats,
  exportAdminData,
  getCourses,
  createCourse,
  updateCourse,
  deleteCourse,
  getEnrollments,
  deleteEnrollment,
  getUsers,
  updateUserAccess,
  updateUserRole,
  _helpers: {
    escapeRegex,
    sanitizeSearchTerm,
    isValidObjectId,
    isSafeMediaOrRouteUrl,
    validateCoursePayload,
    validateCourseUpdatePayload,
    validateCourseAccessPayload,
  },
};
