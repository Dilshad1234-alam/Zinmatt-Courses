import { useMemo, useState } from 'react';
import { Clock, Sparkles, Ticket, Trash2, X } from 'lucide-react';

const CODE_REGEX = /^[A-Z0-9_-]{3,40}$/;

const toLocalDatetimeInputValue = (value) => {
  const dt = value ? new Date(value) : new Date();
  if (Number.isNaN(dt.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}T${pad(
    dt.getHours()
  )}:${pad(dt.getMinutes())}`;
};

const formatDateTimePreview = (dateObj) => {
  if (!dateObj || Number.isNaN(dateObj.getTime())) return '—';
  return dateObj.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
};

const generateRandomCouponCode = (discountType) => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i += 1) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  if (discountType === 'FULL_FREE') return `ZINFREE${suffix}`;
  if (discountType === 'PERCENTAGE') return `ZINOFF${suffix}`;
  return `ZINSAVE${suffix}`;
};

export function CouponFormModal({ coupon = null, onClose, onSave, saving }) {
  const isEditing = Boolean(coupon?._id || coupon?.id);

  const [code, setCode] = useState(coupon?.code || '');
  const [discountType, setDiscountType] = useState(coupon?.discountType || 'FULL_FREE');
  const [discountValue, setDiscountValue] = useState(
    String(
      coupon?.discountType === 'FULL_FREE'
        ? 100
        : (coupon?.discountValue ?? (coupon ? 0 : 50))
    )
  );
  const [applicableTo, setApplicableTo] = useState(coupon?.applicableTo || 'ALL');

  const [validFrom, setValidFrom] = useState(() =>
    toLocalDatetimeInputValue(coupon?.validFrom || new Date())
  );
  const [expiryMode, setExpiryMode] = useState(isEditing ? 'exact' : 'duration');
  const [durationDays, setDurationDays] = useState('7');
  const [durationHours, setDurationHours] = useState('0');
  const [exactExpiresAt, setExactExpiresAt] = useState(() =>
    toLocalDatetimeInputValue(
      coupon?.expiresAt || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    )
  );

  const [maxUses, setMaxUses] = useState(
    coupon?.maxUses !== null && coupon?.maxUses !== undefined ? String(coupon.maxUses) : ''
  );
  const [isActive, setIsActive] = useState(coupon ? coupon.isActive !== false : true);
  const [localError, setLocalError] = useState('');

  const computedExpiryDate = useMemo(() => {
    const startDt = new Date(validFrom);
    if (Number.isNaN(startDt.getTime())) return null;

    if (expiryMode === 'exact') {
      const exp = new Date(exactExpiresAt);
      return Number.isNaN(exp.getTime()) ? null : exp;
    }

    const days = Number(durationDays || 0);
    const hours = Number(durationHours || 0);
    if (!Number.isFinite(days) || !Number.isFinite(hours) || days < 0 || hours < 0 || days + hours <= 0) {
      return null;
    }
    return new Date(startDt.getTime() + Math.round((days * 24 + hours) * 60 * 60 * 1000));
  }, [validFrom, expiryMode, exactExpiresAt, durationDays, durationHours]);

  const applyQuickPreset = (days, hours) => {
    setExpiryMode('duration');
    setDurationDays(String(days));
    setDurationHours(String(hours));
  };

  const extendExactExpiryByHours = (hoursToAdd) => {
    const baseMs = Math.max(
      Date.now(),
      exactExpiresAt ? new Date(exactExpiresAt).getTime() || Date.now() : Date.now()
    );
    setExpiryMode('exact');
    setExactExpiresAt(toLocalDatetimeInputValue(new Date(baseMs + hoursToAdd * 60 * 60 * 1000)));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setLocalError('');

    const cleanCode = code.trim().toUpperCase();
    if (!CODE_REGEX.test(cleanCode)) {
      setLocalError('Coupon code must be 3–40 characters (A-Z, 0-9, "-", "_").');
      return;
    }

    let numericValue = 100;
    if (discountType === 'PERCENTAGE') {
      numericValue = Number(discountValue);
      if (!Number.isFinite(numericValue) || numericValue < 1 || numericValue > 100) {
        setLocalError('Percentage discount must be between 1 and 100.');
        return;
      }
    } else if (discountType === 'FIXED') {
      numericValue = Number(discountValue);
      if (!Number.isFinite(numericValue) || numericValue < 1 || numericValue > 100000) {
        setLocalError('Flat discount must be between ₹1 and ₹100,000.');
        return;
      }
    }

    const startDt = new Date(validFrom);
    if (Number.isNaN(startDt.getTime())) {
      setLocalError('Please choose a valid Start Date & Time.');
      return;
    }

    if (!computedExpiryDate || Number.isNaN(computedExpiryDate.getTime())) {
      setLocalError('Please set a valid expiry date or positive duration (days/hours).');
      return;
    }

    if (computedExpiryDate <= startDt) {
      setLocalError('Expiry Date & Time must be after Start Date & Time.');
      return;
    }

    let resolvedMaxUses = null;
    if (maxUses.trim() !== '' && Number(maxUses) !== 0) {
      const parsedMax = Number(maxUses);
      if (!Number.isInteger(parsedMax) || parsedMax < 1 || parsedMax > 1000000) {
        setLocalError('Max usage limit must be blank/0 (unlimited) or a positive whole number.');
        return;
      }
      resolvedMaxUses = parsedMax;
    }

    onSave(coupon?._id || coupon?.id || null, {
      code: cleanCode,
      discountType,
      discountValue: numericValue,
      applicableTo,
      validFrom: startDt.toISOString(),
      expiresAt: computedExpiryDate.toISOString(),
      maxUses: resolvedMaxUses,
      isActive,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-[#ffffff] border border-[#e5e5e5] rounded-2xl shadow-2xl overflow-hidden my-auto max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#e5e5e5] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-lg bg-[#ff6100] text-[#ffffff] flex items-center justify-center">
              <Ticket className="w-4 h-4" />
            </span>
            <div>
              <h3 className="font-heading font-bold text-lg text-[#000000]">
                {isEditing ? `Edit Coupon (${coupon.code})` : 'Create New Coupon'}
              </h3>
              <p className="font-body text-xs text-[#525252]">
                Saved live in MongoDB and synced immediately with Your Learning Cart.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-full border border-[#e5e5e5] text-[#525252] hover:text-[#000000] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto font-body">
          {localError && (
            <div
              role="alert"
              className="text-xs sm:text-sm font-medium text-[#000000] bg-[#f8f8f8] border border-[#ff6100] rounded-lg px-3.5 py-2.5"
            >
              {localError}
            </div>
          )}

          {/* Coupon Code + Generate */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#525252] mb-1">
              Coupon Code
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="e.g. ZINMATT100 or DIWALI50"
                className="flex-1 text-sm font-bold uppercase bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3.5 py-2.5 text-[#000000] placeholder:normal-case placeholder:font-normal focus:outline-none focus:border-[#ff6100]"
              />
              <button
                type="button"
                onClick={() => setCode(generateRandomCouponCode(discountType))}
                className="inline-flex items-center gap-1.5 text-xs font-semibold bg-[#000000] hover:bg-[#ff6100] text-[#ffffff] px-3.5 py-2.5 rounded-lg transition-colors cursor-pointer shrink-0"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Generate Code</span>
              </button>
            </div>
          </div>

          {/* Discount Type + Discount Value */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#525252] mb-1">
                Discount Type
              </label>
              <select
                value={discountType}
                onChange={(e) => {
                  const next = e.target.value;
                  setDiscountType(next);
                  if (next === 'FULL_FREE') setDiscountValue('100');
                  else if (next === 'PERCENTAGE' && (Number(discountValue) > 100 || Number(discountValue) < 1)) {
                    setDiscountValue('50');
                  } else if (next === 'FIXED' && Number(discountValue) < 1) {
                    setDiscountValue('200');
                  }
                }}
                className="w-full text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3 py-2.5 text-[#000000] focus:outline-none focus:border-[#ff6100]"
              >
                <option value="FULL_FREE">100% Free Full Access</option>
                <option value="PERCENTAGE">Percentage Off (%)</option>
                <option value="FIXED">Flat Discount (₹)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#525252] mb-1">
                {discountType === 'FIXED'
                  ? 'Discount Amount (₹)'
                  : 'Discount Percentage (%)'}
              </label>
              {discountType === 'FULL_FREE' ? (
                <div className="w-full text-sm font-bold bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3.5 py-2.5 text-[#ff6100]">
                  100% Off (₹0 Payable)
                </div>
              ) : (
                <input
                  type="number"
                  min={1}
                  max={discountType === 'PERCENTAGE' ? 100 : 100000}
                  step="1"
                  required
                  value={discountValue}
                  onChange={(e) => setDiscountValue(e.target.value)}
                  className="w-full text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3 py-2.5 text-[#000000] focus:outline-none focus:border-[#ff6100]"
                />
              )}
            </div>
          </div>

          {/* Applicable To + Max Uses */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#525252] mb-1">
                Valid For
              </label>
              <select
                value={applicableTo}
                onChange={(e) => setApplicableTo(e.target.value)}
                className="w-full text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3 py-2.5 text-[#000000] focus:outline-none focus:border-[#ff6100]"
              >
                <option value="ALL">All Courses &amp; Bundle</option>
                <option value="BUNDLE">Full 9-Day Bundle Only</option>
                <option value="SINGLE_DAY">Single Day Courses Only</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#525252] mb-1">
                Max Usage Limit (Optional)
              </label>
              <input
                type="number"
                min={0}
                value={maxUses}
                onChange={(e) => setMaxUses(e.target.value)}
                placeholder="Blank or 0 = Unlimited"
                className="w-full text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3 py-2.5 text-[#000000] focus:outline-none focus:border-[#ff6100]"
              />
            </div>
          </div>

          {/* Validity & Duration Controls */}
          <div className="bg-[#f8f8f8] border border-[#e5e5e5] rounded-xl p-4 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#000000]">
                <Clock className="w-3.5 h-3.5 text-[#ff6100]" />
                <span>Validity &amp; Expiry Schedule</span>
              </span>

              <div className="inline-flex rounded-lg border border-[#e5e5e5] bg-[#ffffff] p-0.5">
                <button
                  type="button"
                  onClick={() => setExpiryMode('duration')}
                  className={`text-xs font-semibold px-3 py-1 rounded-md transition-colors cursor-pointer ${
                    expiryMode === 'duration'
                      ? 'bg-[#ff6100] text-[#ffffff]'
                      : 'text-[#525252] hover:text-[#000000]'
                  }`}
                >
                  Duration (Days / Hours)
                </button>
                <button
                  type="button"
                  onClick={() => setExpiryMode('exact')}
                  className={`text-xs font-semibold px-3 py-1 rounded-md transition-colors cursor-pointer ${
                    expiryMode === 'exact'
                      ? 'bg-[#ff6100] text-[#ffffff]'
                      : 'text-[#525252] hover:text-[#000000]'
                  }`}
                >
                  Exact Date &amp; Time
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#525252] mb-1">
                Start Date &amp; Time
              </label>
              <input
                type="datetime-local"
                required
                value={validFrom}
                onChange={(e) => setValidFrom(e.target.value)}
                className="w-full text-sm bg-[#ffffff] border border-[#e5e5e5] rounded-lg px-3 py-2 text-[#000000] focus:outline-none focus:border-[#ff6100]"
              />
            </div>

            {expiryMode === 'duration' ? (
              <div className="space-y-2.5">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#525252] mb-1">
                      Duration (Days)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={3650}
                      value={durationDays}
                      onChange={(e) => setDurationDays(e.target.value)}
                      className="w-full text-sm bg-[#ffffff] border border-[#e5e5e5] rounded-lg px-3 py-2 text-[#000000] focus:outline-none focus:border-[#ff6100]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#525252] mb-1">
                      Duration (Hours)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={8760}
                      value={durationHours}
                      onChange={(e) => setDurationHours(e.target.value)}
                      className="w-full text-sm bg-[#ffffff] border border-[#e5e5e5] rounded-lg px-3 py-2 text-[#000000] focus:outline-none focus:border-[#ff6100]"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-semibold text-[#525252] mr-1">
                    Quick Presets:
                  </span>
                  {[
                    { label: '24 Hours', d: 0, h: 24 },
                    { label: '3 Days', d: 3, h: 0 },
                    { label: '7 Days', d: 7, h: 0 },
                    { label: '30 Days', d: 30, h: 0 },
                  ].map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => applyQuickPreset(preset.d, preset.h)}
                      className="text-[11px] font-semibold bg-[#ffffff] border border-[#e5e5e5] hover:border-[#ff6100] hover:text-[#ff6100] text-[#000000] px-2.5 py-1 rounded-md cursor-pointer transition-colors"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <div>
                  <label className="block text-xs font-semibold text-[#525252] mb-1">
                    Expiry Date &amp; Time
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={exactExpiresAt}
                    onChange={(e) => setExactExpiresAt(e.target.value)}
                    className="w-full text-sm bg-[#ffffff] border border-[#e5e5e5] rounded-lg px-3 py-2 text-[#000000] focus:outline-none focus:border-[#ff6100]"
                  />
                </div>
                {isEditing && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-semibold text-[#525252] mr-1">
                      Quick Extend:
                    </span>
                    <button
                      type="button"
                      onClick={() => extendExactExpiryByHours(24)}
                      className="text-[11px] font-semibold bg-[#ffffff] border border-[#e5e5e5] hover:border-[#ff6100] text-[#000000] px-2.5 py-1 rounded-md cursor-pointer"
                    >
                      +24 Hours
                    </button>
                    <button
                      type="button"
                      onClick={() => extendExactExpiryByHours(7 * 24)}
                      className="text-[11px] font-semibold bg-[#ffffff] border border-[#e5e5e5] hover:border-[#ff6100] text-[#000000] px-2.5 py-1 rounded-md cursor-pointer"
                    >
                      +7 Days
                    </button>
                  </div>
                )}
              </div>
            )}

            <div className="bg-[#ffffff] border border-[#e5e5e5] rounded-lg px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[#525252]">Calculated Expiry Preview:</span>
              <strong className="text-[#ff6100]">
                {computedExpiryDate ? formatDateTimePreview(computedExpiryDate) : 'Invalid schedule'}
              </strong>
            </div>
          </div>

          <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="w-4 h-4 accent-[#ff6100] cursor-pointer"
            />
            <span className="text-xs font-semibold text-[#000000]">
              Coupon is Active (uncheck to pause manually)
            </span>
          </label>

          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="text-xs sm:text-sm font-semibold border border-[#e5e5e5] text-[#525252] hover:text-[#000000] px-4 py-2.5 rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="text-xs sm:text-sm font-bold bg-[#ff6100] hover:bg-[#000000] disabled:opacity-60 text-[#ffffff] px-5 py-2.5 rounded-lg transition-colors cursor-pointer"
            >
              {saving
                ? isEditing
                  ? 'Saving Changes...'
                  : 'Creating Coupon...'
                : isEditing
                  ? 'Update Coupon'
                  : 'Create Coupon'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function DeleteCouponModal({ coupon, onClose, onConfirm, deleting }) {
  if (!coupon) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#ffffff] border border-[#e5e5e5] rounded-2xl shadow-2xl p-6 space-y-4 font-body"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#000000] text-[#ff6100] flex items-center justify-center shrink-0">
            <Trash2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-heading font-bold text-lg text-[#000000]">
              Delete Coupon?
            </h3>
            <p className="text-xs sm:text-sm text-[#525252] mt-1 leading-relaxed">
              This will permanently remove{' '}
              <strong className="text-[#000000]">{coupon.code}</strong> from MongoDB.
              Learners will no longer be able to apply it at checkout.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="text-xs sm:text-sm font-semibold border border-[#e5e5e5] text-[#525252] hover:text-[#000000] px-4 py-2 rounded-lg cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={deleting}
            onClick={() => onConfirm(coupon)}
            className="text-xs sm:text-sm font-bold bg-[#000000] hover:bg-[#ff6100] disabled:opacity-60 text-[#ffffff] px-4 py-2 rounded-lg transition-colors cursor-pointer"
          >
            {deleting ? 'Deleting...' : 'Delete Permanently'}
          </button>
        </div>
      </div>
    </div>
  );
}
