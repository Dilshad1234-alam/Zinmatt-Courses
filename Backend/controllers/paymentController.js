const crypto = require('crypto');
const Razorpay = require('razorpay');
const Enrollment = require('../models/Enrollment');
const User = require('../models/User');
const Course = require('../models/Course');
const {
  buildCourseConfirmationEmailTemplate,
  sendBrevoEmail,
} = require('../utils/sendEmail');

const DAY_TITLES = {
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

const SINGLE_DAY_PRICE_INR = 199;
const BUNDLE_9_DAY_PRICE_INR = 999;
const BUNDLE_COURSE_TITLE = 'Bundle Courses All';
const ALL_DAY_IDS = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const VALID_PURCHASE_TYPES = new Set(['single_day', 'bundle_9_day']);
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const getRazorpayCredentials = () => {
  const keyId = String(process.env.RAZORPAY_KEY_ID || '').trim();
  const keySecret = String(process.env.RAZORPAY_KEY_SECRET || '').trim();

  if (
    !keyId ||
    !keySecret ||
    keyId === 'your_key_id' ||
    keySecret === 'your_key_secret'
  ) {
    return {
      error:
        'Razorpay credentials are not configured. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in Backend/.env.',
    };
  }

  return { keyId, keySecret };
};

const parseDayNumber = (value) => {
  if (typeof value === 'number' && Number.isInteger(value)) {
    return value >= 1 ? value : null;
  }

  if (typeof value === 'string') {
    const trimmed = value.trim().toLowerCase();
    const match = trimmed.match(/^(?:day[-_]?)?([1-9]\d*)$/);
    if (match) {
      return Number(match[1]);
    }
  }

  return null;
};

const validateCustomer = (body = {}) => {
  const fullName = String(body.fullName || body.customer?.name || '').trim();
  const phone = String(body.phone || body.customer?.phone || '').trim();
  const email = String(body.email || body.customer?.email || '')
    .trim()
    .toLowerCase();

  if (fullName.length < 2) {
    return { error: 'Full name is required and must be at least 2 characters.' };
  }

  const digits = phone.replace(/\D/g, '');
  if (digits.length < 10) {
    return { error: 'A valid mobile / WhatsApp number with at least 10 digits is required.' };
  }

  if (!EMAIL_REGEX.test(email)) {
    return { error: 'A valid email address is required.' };
  }

  return { fullName, phone, email };
};

const resolvePurchaseDetails = (body = {}) => {
  const rawType = body.purchaseType;
  if (rawType !== undefined && !VALID_PURCHASE_TYPES.has(rawType)) {
    return { error: 'purchaseType must be either "single_day" or "bundle_9_day".' };
  }

  const rawDayIds = body.dayIds;
  const parsedDayIds = [];

  if (rawDayIds !== undefined) {
    if (!Array.isArray(rawDayIds)) {
      return { error: 'dayIds must be an array of day numbers between 1 and 9.' };
    }

    for (const rawId of rawDayIds) {
      const parsed = parseDayNumber(rawId);
      if (!parsed) {
        return { error: `Invalid dayId "${rawId}". Day numbers must be positive integers.` };
      }
      if (!parsedDayIds.includes(parsed)) {
        parsedDayIds.push(parsed);
      }
    }
    parsedDayIds.sort((a, b) => a - b);
  }

  const hasBundleItem =
    body.isBundle === true ||
    (Array.isArray(body.items) &&
      body.items.some(
        (item) =>
          item &&
          (item.id === 'zinmatt-9-day-program' || item.isBundle === true)
      ));

  const isBundlePurchase =
    hasBundleItem ||
    rawType === 'bundle_9_day' ||
    (rawType !== 'single_day' && parsedDayIds.length >= ALL_DAY_IDS.length);

  const purchaseType = isBundlePurchase ? 'bundle_9_day' : 'single_day';

  if (purchaseType === 'bundle_9_day') {
    const finalDayIds = parsedDayIds.length > 0 ? parsedDayIds : [...ALL_DAY_IDS];
    return {
      purchaseType: 'bundle_9_day',
      isBundle: true,
      courseTitle: BUNDLE_COURSE_TITLE,
      dayIds: finalDayIds,
      amount: BUNDLE_9_DAY_PRICE_INR,
    };
  }

  if (parsedDayIds.length === 0) {
    return { error: 'At least one valid dayId is required for single_day purchases.' };
  }

  return {
    purchaseType: 'single_day',
    isBundle: false,
    dayIds: parsedDayIds,
    amount: parsedDayIds.length * SINGLE_DAY_PRICE_INR,
  };
};

const applyLiveCoursePricing = async (purchase) => {
  if (!purchase || purchase.error) {
    return purchase;
  }

  if (purchase.isBundle || purchase.purchaseType === 'bundle_9_day') {
    const activeCourses = await Course.find(
      { isActive: true },
      { dayNumber: 1 }
    ).lean();
    const activeDayIds = activeCourses
      .map((c) => c.dayNumber)
      .filter((n) => Number.isInteger(n) && n >= 1);
    const mergedBundleDays = Array.from(
      new Set([...ALL_DAY_IDS, ...(purchase.dayIds || []), ...activeDayIds])
    ).sort((a, b) => a - b);

    return {
      ...purchase,
      purchaseType: 'bundle_9_day',
      isBundle: true,
      courseTitle: BUNDLE_COURSE_TITLE,
      dayIds: mergedBundleDays,
      amount: BUNDLE_9_DAY_PRICE_INR,
    };
  }

  const dbCourses = await Course.find(
    { dayNumber: { $in: purchase.dayIds } },
    { dayNumber: 1, price: 1, title: 1 }
  ).lean();

  if (!dbCourses.length) return purchase;

  const priceMap = new Map(dbCourses.map((c) => [c.dayNumber, c.price]));
  const total = purchase.dayIds.reduce((sum, id) => {
    const p = priceMap.get(id);
    return sum + (typeof p === 'number' && p >= 0 ? p : SINGLE_DAY_PRICE_INR);
  }, 0);

  return {
    ...purchase,
    amount: total > 0 ? total : purchase.amount,
  };
};

const verifyHmacSignature = (orderId, paymentId, signature, keySecret) => {
  const expectedSignature = crypto
    .createHmac('sha256', keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');

  const expectedBuffer = Buffer.from(expectedSignature, 'utf8');
  const actualBuffer = Buffer.from(String(signature || ''), 'utf8');

  if (expectedBuffer.length !== actualBuffer.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuffer, actualBuffer);
};

const collectUniquePurchasedDays = (enrollments) => {
  const daySet = new Set();
  for (const enrollment of enrollments) {
    for (const dayId of enrollment.dayIds || []) {
      daySet.add(dayId);
    }
  }
  return Array.from(daySet).sort((a, b) => a - b);
};

/**
 * POST /api/payments/create-order
 */
const createOrder = async (req, res, next) => {
  try {
    const customer = validateCustomer(req.body);
    if (customer.error) {
      return res.status(400).json({ message: customer.error });
    }

    const resolved = resolvePurchaseDetails(req.body);
    if (resolved.error) {
      return res.status(400).json({ message: resolved.error });
    }
    const purchase = await applyLiveCoursePricing(resolved);

    const credentials = getRazorpayCredentials();
    if (credentials.error) {
      return res.status(500).json({ message: credentials.error });
    }

    const amountInPaise = purchase.amount * 100;
    const razorpay = new Razorpay({
      key_id: credentials.keyId,
      key_secret: credentials.keySecret,
    });

    const order = await razorpay.orders.create({
      amount: amountInPaise,
      currency: 'INR',
      receipt: `zinmatt_${Date.now()}`,
      notes: {
        fullName: customer.fullName,
        phone: customer.phone,
        email: customer.email,
        purchaseType: purchase.purchaseType,
        isBundle: String(Boolean(purchase.isBundle)),
        dayIds: purchase.dayIds.join(','),
      },
    });

    return res.status(201).json({
      orderId: order.id,
      amount: purchase.amount,
      amountInPaise: order.amount,
      currency: order.currency,
      keyId: credentials.keyId,
      dayIds: purchase.dayIds,
      purchaseType: purchase.purchaseType,
      isBundle: Boolean(purchase.isBundle),
      courseTitle: purchase.isBundle ? BUNDLE_COURSE_TITLE : undefined,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/payments/verify
 */
const verifyPayment = async (req, res, next) => {
  try {
    const razorpayOrderId = String(
      req.body.razorpay_order_id || req.body.razorpayOrderId || ''
    ).trim();
    const razorpayPaymentId = String(
      req.body.razorpay_payment_id || req.body.razorpayPaymentId || ''
    ).trim();
    const razorpaySignature = String(
      req.body.razorpay_signature || req.body.razorpaySignature || ''
    ).trim();

    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      return res.status(400).json({
        success: false,
        message: 'razorpay_order_id, razorpay_payment_id, and razorpay_signature are required.',
      });
    }

    const customer = validateCustomer(req.body);
    if (customer.error) {
      return res.status(400).json({ success: false, message: customer.error });
    }

    const resolved = resolvePurchaseDetails(req.body);
    if (resolved.error) {
      return res.status(400).json({ success: false, message: resolved.error });
    }
    const purchase = await applyLiveCoursePricing(resolved);

    const credentials = getRazorpayCredentials();
    if (credentials.error) {
      return res.status(500).json({ success: false, message: credentials.error });
    }

    const isValidSignature = verifyHmacSignature(
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
      credentials.keySecret
    );

    if (!isValidSignature) {
      return res.status(400).json({
        success: false,
        message: 'Invalid Razorpay payment signature.',
      });
    }

    const accountEmail = String(req.user?.email || customer.email)
      .trim()
      .toLowerCase();

    const isBundleOrder =
      Boolean(purchase.isBundle) || purchase.purchaseType === 'bundle_9_day';
    const resolvedCourseTitle = isBundleOrder
      ? BUNDLE_COURSE_TITLE
      : purchase.dayIds
          .map((id) => DAY_TITLES[id] || `Day ${id} Session`)
          .join(', ');

    let enrollment = await Enrollment.findOne({ razorpayPaymentId });
    let isNewEnrollment = false;
    if (!enrollment) {
      enrollment = await Enrollment.create({
        fullName: customer.fullName,
        phone: customer.phone,
        email: accountEmail,
        purchaseType: purchase.purchaseType,
        isBundle: isBundleOrder,
        courseTitle: resolvedCourseTitle,
        dayIds: purchase.dayIds,
        amount: purchase.amount,
        razorpayOrderId,
        razorpayPaymentId,
        razorpaySignature,
        status: 'paid',
      });
      isNewEnrollment = true;
    }

    const paidEnrollments = await Enrollment.find({
      email: accountEmail,
      status: 'paid',
    }).sort({ createdAt: -1 });

    const userDoc = await User.findOne({ email: accountEmail });
    const revokedSet = new Set(userDoc?.revokedCourses || []);
    const paidDayIds = collectUniquePurchasedDays(paidEnrollments).filter(
      (id) => !revokedSet.has(id) || purchase.dayIds.includes(id)
    );
    const mergedSet = new Set([...(userDoc?.purchasedCourses || []), ...paidDayIds]);
    for (const newlyBought of purchase.dayIds) {
      mergedSet.add(newlyBought);
      revokedSet.delete(newlyBought);
    }
    const purchasedDayIds = Array.from(mergedSet).sort((a, b) => a - b);
    const hasFullBundle =
      isBundleOrder ||
      Boolean(userDoc?.hasFullBundle) ||
      purchasedDayIds.length >= ALL_DAY_IDS.length ||
      paidEnrollments.some(
        (item) =>
          (item.isBundle || item.purchaseType === 'bundle_9_day') &&
          revokedSet.size === 0
      );

    await User.findOneAndUpdate(
      { email: accountEmail },
      {
        $set: {
          purchasedCourses: purchasedDayIds,
          revokedCourses: Array.from(revokedSet).sort((a, b) => a - b),
          hasFullBundle,
        },
      }
    );

    if (isNewEnrollment) {
      const courseTitle = resolvedCourseTitle;
      const frontendBase = String(process.env.FRONTEND_URL || 'http://localhost:5173').replace(
        /\/+$/,
        ''
      );
      const ctaUrl = `${frontendBase}/courses`;

      sendBrevoEmail({
        toEmail: customer.email,
        toName: customer.fullName,
        subject: 'Course Confirmed — Welcome to Zinmatt Courses',
        htmlContent: buildCourseConfirmationEmailTemplate({
          fullName: customer.fullName,
          courseTitle,
          amount: purchase.amount,
          orderId: razorpayOrderId,
          paymentId: razorpayPaymentId,
          ctaUrl,
        }),
        textContent: `Hi ${customer.fullName},\n\nYour enrollment is confirmed for ${courseTitle}.\nAmount Paid: INR ${purchase.amount}\nOrder ID: ${razorpayOrderId}\nPayment ID: ${razorpayPaymentId}\nStart learning: ${ctaUrl}\n\n- Zinmatt Courses`,
      }).catch((mailErr) => {
        console.error('Brevo course confirmation email failed:', mailErr.message);
      });
    }

    return res.status(200).json({
      success: true,
      enrollment,
      purchasedDayIds,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/payments/purchases
 */
const getUserPurchases = async (req, res, next) => {
  try {
    const email = String(req.user?.email || '')
      .trim()
      .toLowerCase();

    if (!EMAIL_REGEX.test(email)) {
      return res.status(401).json({ success: false, message: 'Authentication required.' });
    }

    const enrollments = await Enrollment.find({
      email,
      status: 'paid',
    }).sort({ createdAt: -1 });

    const revokedSet = new Set(req.user?.revokedCourses || []);
    const paidFromEnrollments = collectUniquePurchasedDays(enrollments).filter(
      (id) => !revokedSet.has(id)
    );
    const mergedSet = new Set([
      ...(Array.isArray(req.user?.purchasedCourses) ? req.user.purchasedCourses : []),
      ...paidFromEnrollments,
    ]);
    for (const revokedId of revokedSet) {
      mergedSet.delete(revokedId);
    }
    const purchasedDayIds = Array.from(mergedSet).sort((a, b) => a - b);
    const hasFullBundle =
      Boolean(req.user?.hasFullBundle) ||
      (purchasedDayIds.length === ALL_DAY_IDS.length && revokedSet.size === 0);

    return res.status(200).json({
      success: true,
      purchasedDayIds,
      hasFullBundle,
      enrollments,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/payments/preview/:daySlug
 * Verifies authenticated user owns the requested day course (or full bundle).
 */
const getCoursePreviewAccess = async (req, res, next) => {
  try {
    const dayNum = parseDayNumber(req.params?.daySlug);
    if (!dayNum) {
      return res.status(400).json({
        success: false,
        hasAccess: false,
        message: 'Invalid course day identifier.',
      });
    }

    const user = req.user;
    if (!user) {
      return res.status(401).json({
        success: false,
        hasAccess: false,
        message: 'Authentication required to preview courses.',
      });
    }

    const revokedByAdmin =
      Array.isArray(user.revokedCourses) && user.revokedCourses.includes(dayNum);

    const ownsViaUserDoc =
      !revokedByAdmin &&
      (Boolean(user.hasFullBundle) ||
        (Array.isArray(user.purchasedCourses) && user.purchasedCourses.includes(dayNum)));

    let hasAccess = ownsViaUserDoc;

    if (!hasAccess && !revokedByAdmin) {
      const enrollment = await Enrollment.findOne({
        email: user.email,
        status: 'paid',
        $or: [{ purchaseType: 'bundle_9_day' }, { dayIds: dayNum }],
      });
      hasAccess = Boolean(enrollment);
    }

    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        hasAccess: false,
        message: 'Enrollment required to access this course preview.',
      });
    }

    const courseDoc = await Course.findOne(
      { dayNumber: dayNum },
      { title: 1, videoUrl: 1, previewUrl: 1, imageUrl: 1, coverImage: 1 }
    ).lean();

    return res.status(200).json({
      success: true,
      hasAccess: true,
      dayId: dayNum,
      daySlug: `day-${dayNum}`,
      title: courseDoc?.title || DAY_TITLES[dayNum] || `Day ${dayNum}`,
      videoUrl: courseDoc?.videoUrl || '',
      previewUrl: courseDoc?.previewUrl || `/preview/day-${dayNum}`,
      imageUrl: courseDoc?.imageUrl || courseDoc?.coverImage || '',
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createOrder,
  verifyPayment,
  getUserPurchases,
  getCoursePreviewAccess,
  // Exported for unit verification without hitting live Razorpay/MongoDB
  _helpers: {
    parseDayNumber,
    validateCustomer,
    resolvePurchaseDetails,
    verifyHmacSignature,
  },
};
