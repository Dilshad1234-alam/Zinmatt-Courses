const Coupon = require('../models/Coupon');

const DEFAULT_FREE_COUPONS = [
  {
    code: 'ZINMATT100',
    discountType: 'FULL_FREE',
    discountValue: 100,
    applicableTo: 'ALL',
    isActive: true,
    maxUses: null,
  },
  {
    code: 'MAHAKUMBHFREE',
    discountType: 'FULL_FREE',
    discountValue: 100,
    applicableTo: 'ALL',
    isActive: true,
    maxUses: null,
  },
];

const VALID_DISCOUNT_TYPES = new Set(['FULL_FREE', 'PERCENTAGE', 'FIXED']);
const VALID_APPLICABLE_TO = new Set(['ALL', 'BUNDLE', 'SINGLE_DAY']);
const CODE_REGEX = /^[A-Z0-9_-]{3,40}$/;

const normalizeCouponCode = (raw) => String(raw || '').trim().toUpperCase();

let defaultSeedChecked = false;

/**
 * Seed default coupons into MongoDB only when the Coupon collection is empty.
 */
const ensureDefaultCouponsSeeded = async () => {
  if (defaultSeedChecked) return;
  const count = await Coupon.countDocuments();
  if (count === 0) {
    const now = new Date();
    const oneYearLater = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);
    await Coupon.insertMany(
      DEFAULT_FREE_COUPONS.map((item) => ({
        ...item,
        validFrom: now,
        expiresAt: oneYearLater,
        usedCount: 0,
        createdBy: 'system-seed',
      }))
    );
  }
  defaultSeedChecked = true;
};

/**
 * Compute live status for a coupon document relative to `now`.
 */
const computeCouponStatus = (coupon, now = new Date()) => {
  if (!coupon) return 'Invalid';
  if (!coupon.isActive) return 'Disabled';

  const validFrom = coupon.validFrom ? new Date(coupon.validFrom) : new Date(0);
  const expiresAt = coupon.expiresAt ? new Date(coupon.expiresAt) : new Date(0);

  if (now < validFrom) return 'Scheduled';
  if (Number.isNaN(expiresAt.getTime()) || now > expiresAt) return 'Expired';

  if (
    coupon.maxUses !== null &&
    coupon.maxUses !== undefined &&
    Number(coupon.usedCount || 0) >= Number(coupon.maxUses)
  ) {
    return 'Usage Limit Reached';
  }

  return 'Active';
};

/**
 * Format human-readable remaining validity window and expiring-soon flag.
 */
const computeRemainingTime = (coupon, now = new Date()) => {
  const validFrom = coupon.validFrom ? new Date(coupon.validFrom) : new Date(0);
  const expiresAt = coupon.expiresAt ? new Date(coupon.expiresAt) : new Date(0);

  if (Number.isNaN(expiresAt.getTime())) {
    return { remainingLabel: 'Invalid expiry', remainingMs: 0, expiringSoon: false };
  }

  const formatSpan = (ms) => {
    const totalMinutes = Math.max(0, Math.floor(ms / 60000));
    const days = Math.floor(totalMinutes / (24 * 60));
    const hours = Math.floor((totalMinutes % (24 * 60)) / 60);
    const minutes = totalMinutes % 60;

    if (days > 0) return `${days}d ${hours}h`;
    if (hours > 0) return `${hours}h ${minutes}m`;
    if (minutes > 0) return `${minutes}m`;
    return '< 1m';
  };

  if (now < validFrom) {
    const untilStartMs = validFrom.getTime() - now.getTime();
    return {
      remainingLabel: `Starts in ${formatSpan(untilStartMs)}`,
      remainingMs: untilStartMs,
      expiringSoon: false,
    };
  }

  const diffMs = expiresAt.getTime() - now.getTime();
  if (diffMs <= 0) {
    return { remainingLabel: 'Expired', remainingMs: 0, expiringSoon: false };
  }

  return {
    remainingLabel: `${formatSpan(diffMs)} left`,
    remainingMs: diffMs,
    expiringSoon: diffMs <= 48 * 60 * 60 * 1000,
  };
};

/**
 * Compute discount and final payable from a Coupon document and verified server subtotal.
 */
const calculateCouponDiscount = (coupon, baseAmount) => {
  const safeBase = Math.max(0, Math.round(Number(baseAmount) || 0));
  if (!coupon) {
    return {
      originalAmount: safeBase,
      discountAmount: 0,
      finalAmount: safeBase,
      discountPercent: 0,
      unlocksFullAccess: false,
    };
  }

  const type = coupon.discountType || 'FULL_FREE';
  let discountAmount = 0;
  let discountPercent = 0;

  if (type === 'FULL_FREE') {
    discountAmount = safeBase;
    discountPercent = 100;
  } else if (type === 'PERCENTAGE') {
    const pct = Math.min(100, Math.max(0, Number(coupon.discountValue) || 0));
    discountPercent = pct;
    discountAmount =
      pct === 100 ? safeBase : Math.min(safeBase, Math.round((safeBase * pct) / 100));
  } else if (type === 'FIXED') {
    const flat = Math.max(0, Math.round(Number(coupon.discountValue) || 0));
    discountAmount = Math.min(safeBase, flat);
    discountPercent = safeBase > 0 ? Math.round((discountAmount / safeBase) * 100) : 0;
  }

  const finalAmount = Math.max(0, safeBase - discountAmount);
  const unlocksFullAccess =
    finalAmount === 0 &&
    (type === 'FULL_FREE' ||
      coupon.applicableTo === 'ALL' ||
      coupon.applicableTo === 'BUNDLE');

  return {
    originalAmount: safeBase,
    discountAmount,
    finalAmount,
    discountPercent,
    unlocksFullAccess,
  };
};

/**
 * Strictly validate a MongoDB Coupon record against time window, usage limits,
 * active flag, and cart applicability.
 */
const validateCouponForPurchase = (
  couponDoc,
  { purchaseType = 'bundle_9_day', isBundle = false, baseAmount = 4999, now = new Date() } = {}
) => {
  if (!couponDoc) {
    return { valid: false, message: 'Invalid coupon code' };
  }

  if (!couponDoc.isActive) {
    return { valid: false, message: 'Coupon is currently disabled' };
  }

  const validFrom = couponDoc.validFrom ? new Date(couponDoc.validFrom) : new Date(0);
  if (now < validFrom) {
    return { valid: false, message: 'Coupon not active yet' };
  }

  const expiresAt = couponDoc.expiresAt ? new Date(couponDoc.expiresAt) : new Date(0);
  if (Number.isNaN(expiresAt.getTime()) || now > expiresAt) {
    return { valid: false, message: 'Coupon expired' };
  }

  if (
    couponDoc.maxUses !== null &&
    couponDoc.maxUses !== undefined &&
    Number(couponDoc.usedCount || 0) >= Number(couponDoc.maxUses)
  ) {
    return { valid: false, message: 'Coupon usage limit reached' };
  }

  const resolvedScope =
    isBundle || purchaseType === 'bundle_9_day' ? 'BUNDLE' : 'SINGLE_DAY';
  const applicableTo = couponDoc.applicableTo || 'ALL';

  if (applicableTo === 'BUNDLE' && resolvedScope !== 'BUNDLE') {
    return {
      valid: false,
      message: 'This coupon is valid only for the Full 9-Day Bundle',
    };
  }

  if (applicableTo === 'SINGLE_DAY' && resolvedScope !== 'SINGLE_DAY') {
    return {
      valid: false,
      message: 'This coupon is valid only for Single Day courses',
    };
  }

  const pricing = calculateCouponDiscount(couponDoc, baseAmount);
  return {
    valid: true,
    coupon: couponDoc,
    ...pricing,
  };
};

const formatCouponLabel = (coupon) => {
  const type = coupon?.discountType || 'FULL_FREE';
  if (type === 'FULL_FREE') return '100% Free Full Access';
  if (type === 'PERCENTAGE') return `${Number(coupon.discountValue || 0)}% Off`;
  return `₹${Number(coupon.discountValue || 0).toLocaleString('en-IN')} Flat Off`;
};

module.exports = {
  DEFAULT_FREE_COUPONS,
  VALID_DISCOUNT_TYPES,
  VALID_APPLICABLE_TO,
  CODE_REGEX,
  normalizeCouponCode,
  ensureDefaultCouponsSeeded,
  computeCouponStatus,
  computeRemainingTime,
  calculateCouponDiscount,
  validateCouponForPurchase,
  formatCouponLabel,
};
