const mongoose = require('mongoose');
const Coupon = require('../models/Coupon');
const {
  CODE_REGEX,
  VALID_APPLICABLE_TO,
  VALID_DISCOUNT_TYPES,
  computeCouponStatus,
  computeRemainingTime,
  ensureDefaultCouponsSeeded,
  formatCouponLabel,
  normalizeCouponCode,
} = require('../utils/coupons');

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(String(id || ''));

const formatAdminCoupon = (doc, now = new Date()) => {
  const status = computeCouponStatus(doc, now);
  const { remainingLabel, remainingMs, expiringSoon } = computeRemainingTime(doc, now);

  return {
    id: String(doc._id),
    _id: String(doc._id),
    code: doc.code,
    discountType: doc.discountType,
    discountValue: doc.discountValue,
    applicableTo: doc.applicableTo || 'ALL',
    validFrom: doc.validFrom,
    expiresAt: doc.expiresAt,
    maxUses: doc.maxUses ?? null,
    usedCount: Number(doc.usedCount || 0),
    isActive: Boolean(doc.isActive),
    createdBy: doc.createdBy || '',
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
    status,
    remainingLabel,
    remainingMs,
    expiringSoon,
    label: formatCouponLabel(doc),
  };
};

const parseOptionalDate = (raw, label) => {
  const dt = new Date(raw);
  if (Number.isNaN(dt.getTime())) {
    return { error: `${label} must be a valid date and time.` };
  }
  return { date: dt };
};

const validateCouponAdminPayload = (
  body = {},
  { isCreate = false, existingCoupon = null } = {}
) => {
  const updates = {};

  if (isCreate || body.code !== undefined) {
    const code = normalizeCouponCode(body.code);
    if (!CODE_REGEX.test(code)) {
      return {
        error: 'Coupon code must be 3–40 characters using only A-Z, 0-9, "-" or "_".',
      };
    }
    updates.code = code;
  }

  const effectiveType =
    body.discountType !== undefined
      ? String(body.discountType).trim().toUpperCase()
      : existingCoupon?.discountType || 'FULL_FREE';

  if (isCreate || body.discountType !== undefined) {
    if (!VALID_DISCOUNT_TYPES.has(effectiveType)) {
      return {
        error: 'discountType must be "FULL_FREE", "PERCENTAGE", or "FIXED".',
      };
    }
    updates.discountType = effectiveType;
  }

  if (isCreate || body.discountValue !== undefined || body.discountType !== undefined) {
    if (effectiveType === 'FULL_FREE') {
      updates.discountValue = 100;
    } else {
      const rawVal =
        body.discountValue !== undefined
          ? Number(body.discountValue)
          : Number(existingCoupon?.discountValue ?? 0);
      if (effectiveType === 'PERCENTAGE') {
        if (!Number.isFinite(rawVal) || rawVal < 1 || rawVal > 100) {
          return { error: 'Percentage discount must be between 1 and 100.' };
        }
        updates.discountValue = Math.round(rawVal * 100) / 100;
      } else {
        if (!Number.isFinite(rawVal) || rawVal < 1 || rawVal > 100000) {
          return { error: 'Fixed discount amount must be between ₹1 and ₹100,000.' };
        }
        updates.discountValue = Math.round(rawVal);
      }
    }
  }

  if (isCreate || body.applicableTo !== undefined) {
    const applicableTo = String(
      body.applicableTo !== undefined
        ? body.applicableTo
        : existingCoupon?.applicableTo || 'ALL'
    )
      .trim()
      .toUpperCase();
    if (!VALID_APPLICABLE_TO.has(applicableTo)) {
      return { error: 'applicableTo must be "ALL", "BUNDLE", or "SINGLE_DAY".' };
    }
    updates.applicableTo = applicableTo;
  }

  let effectiveValidFrom = existingCoupon?.validFrom
    ? new Date(existingCoupon.validFrom)
    : new Date();
  if (body.validFrom !== undefined && String(body.validFrom).trim() !== '') {
    const parsedFrom = parseOptionalDate(body.validFrom, 'Start date & time (validFrom)');
    if (parsedFrom.error) return { error: parsedFrom.error };
    effectiveValidFrom = parsedFrom.date;
    updates.validFrom = effectiveValidFrom;
  } else if (isCreate) {
    updates.validFrom = effectiveValidFrom;
  }

  const hasDurationFields =
    body.durationDays !== undefined || body.durationHours !== undefined;
  const hasExtendFields =
    body.extendDays !== undefined || body.extendHours !== undefined;

  if (body.expiresAt !== undefined && String(body.expiresAt).trim() !== '') {
    const parsedExpiry = parseOptionalDate(body.expiresAt, 'Expiry date & time (expiresAt)');
    if (parsedExpiry.error) return { error: parsedExpiry.error };
    updates.expiresAt = parsedExpiry.date;
  } else if (hasDurationFields) {
    const days = Number(body.durationDays || 0);
    const hours = Number(body.durationHours || 0);
    if (
      !Number.isFinite(days) ||
      !Number.isFinite(hours) ||
      days < 0 ||
      hours < 0 ||
      days + hours <= 0
    ) {
      return {
        error: 'Duration days and hours must add up to a positive validity period.',
      };
    }
    const durationMs = Math.round((days * 24 + hours) * 60 * 60 * 1000);
    updates.expiresAt = new Date(effectiveValidFrom.getTime() + durationMs);
  } else if (!isCreate && hasExtendFields) {
    const extendDays = Number(body.extendDays || 0);
    const extendHours = Number(body.extendHours || 0);
    if (
      !Number.isFinite(extendDays) ||
      !Number.isFinite(extendHours) ||
      extendDays < 0 ||
      extendHours < 0 ||
      extendDays + extendHours <= 0
    ) {
      return { error: 'Extension duration must be positive.' };
    }
    const baseTime = Math.max(
      Date.now(),
      existingCoupon?.expiresAt ? new Date(existingCoupon.expiresAt).getTime() : Date.now()
    );
    updates.expiresAt = new Date(
      baseTime + Math.round((extendDays * 24 + extendHours) * 60 * 60 * 1000)
    );
  } else if (isCreate) {
    return {
      error: 'Please provide either an expiry date & time or a duration in days/hours.',
    };
  }

  const effectiveExpiresAt = updates.expiresAt
    ? updates.expiresAt
    : existingCoupon?.expiresAt
      ? new Date(existingCoupon.expiresAt)
      : null;

  if (effectiveExpiresAt && effectiveExpiresAt <= effectiveValidFrom) {
    return {
      error: 'Expiry date & time must be after the start date & time.',
    };
  }

  if (body.maxUses !== undefined) {
    if (
      body.maxUses === null ||
      body.maxUses === '' ||
      Number(body.maxUses) === 0
    ) {
      updates.maxUses = null;
    } else {
      const parsedMax = Number(body.maxUses);
      if (!Number.isInteger(parsedMax) || parsedMax < 1 || parsedMax > 1000000) {
        return {
          error: 'Max usage limit must be blank/0 (unlimited) or a positive whole number.',
        };
      }
      updates.maxUses = parsedMax;
    }
  } else if (isCreate) {
    updates.maxUses = null;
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
    return { error: 'No valid coupon fields provided to update.' };
  }

  return { updates };
};

/**
 * GET /api/admin/coupons
 */
const getAdminCoupons = async (req, res, next) => {
  try {
    await ensureDefaultCouponsSeeded();

    const now = new Date();
    const rawSearch = typeof req.query?.search === 'string' ? req.query.search.trim().toUpperCase() : '';
    const rawStatus = typeof req.query?.status === 'string' ? req.query.status.trim() : '';

    const allDocs = await Coupon.find().sort({ createdAt: -1 }).lean();
    const formattedAll = allDocs.map((doc) => formatAdminCoupon(doc, now));

    const summary = {
      totalCoupons: formattedAll.length,
      activeCoupons: formattedAll.filter((c) => c.status === 'Active').length,
      scheduledCount: formattedAll.filter((c) => c.status === 'Scheduled').length,
      expiringSoonCount: formattedAll.filter(
        (c) => c.status === 'Active' && c.expiringSoon
      ).length,
      totalRedemptions: formattedAll.reduce((sum, c) => sum + (c.usedCount || 0), 0),
    };

    const coupons = formattedAll.filter((coupon) => {
      if (rawSearch && !coupon.code.includes(rawSearch)) {
        return false;
      }
      if (rawStatus && coupon.status !== rawStatus) {
        return false;
      }
      return true;
    });

    return res.status(200).json({
      success: true,
      summary,
      coupons,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/admin/coupons
 */
const createCoupon = async (req, res, next) => {
  try {
    await ensureDefaultCouponsSeeded();

    const validation = validateCouponAdminPayload(req.body, { isCreate: true });
    if (validation.error) {
      return res.status(400).json({
        success: false,
        message: validation.error,
      });
    }

    const existing = await Coupon.findOne({ code: validation.updates.code }).lean();
    if (existing) {
      return res.status(409).json({
        success: false,
        message: `Coupon code "${validation.updates.code}" already exists.`,
      });
    }

    const created = await Coupon.create({
      ...validation.updates,
      usedCount: 0,
      createdBy: req.user?._id || req.user?.email || 'admin',
    });

    return res.status(201).json({
      success: true,
      coupon: formatAdminCoupon(created.toObject()),
    });
  } catch (err) {
    if (err?.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'A coupon with this code already exists.',
      });
    }
    next(err);
  }
};

/**
 * PATCH /api/admin/coupons/:id
 */
const updateCoupon = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid coupon ID.',
      });
    }

    const existing = await Coupon.findById(id).lean();
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Coupon not found.',
      });
    }

    const validation = validateCouponAdminPayload(req.body, {
      isCreate: false,
      existingCoupon: existing,
    });
    if (validation.error) {
      return res.status(400).json({
        success: false,
        message: validation.error,
      });
    }

    if (validation.updates.code && validation.updates.code !== existing.code) {
      const conflict = await Coupon.findOne({
        code: validation.updates.code,
        _id: { $ne: id },
      }).lean();
      if (conflict) {
        return res.status(409).json({
          success: false,
          message: `Coupon code "${validation.updates.code}" already exists.`,
        });
      }
    }

    const updated = await Coupon.findByIdAndUpdate(
      id,
      { $set: validation.updates },
      { new: true, runValidators: true }
    ).lean();

    return res.status(200).json({
      success: true,
      coupon: formatAdminCoupon(updated),
    });
  } catch (err) {
    if (err?.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'A coupon with this code already exists.',
      });
    }
    next(err);
  }
};

/**
 * DELETE /api/admin/coupons/:id
 */
const deleteCoupon = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid coupon ID.',
      });
    }

    const deleted = await Coupon.findByIdAndDelete(id).lean();
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Coupon not found.',
      });
    }

    return res.status(200).json({
      success: true,
      deletedId: String(deleted._id),
      message: `Deleted coupon "${deleted.code}".`,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAdminCoupons,
  createCoupon,
  updateCoupon,
  deleteCoupon,
  _helpers: {
    formatAdminCoupon,
    validateCouponAdminPayload,
  },
};
