import { useState } from 'react';
import { Check, Image as ImageIcon, Trash2, X } from 'lucide-react';

const DEFAULT_DAY_NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8, 9];

const isSafeUrlInput = (value) => {
  const url = String(value || '').trim();
  if (!url) return true;
  if (url.startsWith('/') && !url.startsWith('//')) return true;
  return /^https?:\/\//i.test(url);
};

export function CourseFormModal({
  course = null,
  defaultDayNumber = 1,
  onClose,
  onSave,
  saving,
}) {
  const isEditing = Boolean(course?._id);
  const initialDay = course?.dayNumber ?? defaultDayNumber;

  const [dayNumber, setDayNumber] = useState(String(initialDay));
  const [dayLabel, setDayLabel] = useState(course?.dayLabel || `Day ${initialDay}`);
  const [dayLabelTouched, setDayLabelTouched] = useState(Boolean(course?.dayLabel));
  const [title, setTitle] = useState(course?.title || '');
  const [mentor, setMentor] = useState(course?.mentor || '');
  const [price, setPrice] = useState(String(course?.price ?? 199));
  const [imageUrl, setImageUrl] = useState(course?.imageUrl || course?.coverImage || '');
  const [failedPreviewUrl, setFailedPreviewUrl] = useState('');
  const [videoUrl, setVideoUrl] = useState(course?.videoUrl || '');
  const [description, setDescription] = useState(course?.description || '');
  const [topicsText, setTopicsText] = useState(
    Array.isArray(course?.topics) ? course.topics.join('\n') : ''
  );
  const [isActive, setIsActive] = useState(course ? course.isActive !== false : true);
  const [localError, setLocalError] = useState('');

  const trimmedImage = imageUrl.trim();
  const canShowLiveImage =
    Boolean(trimmedImage) &&
    isSafeUrlInput(trimmedImage) &&
    failedPreviewUrl !== trimmedImage;

  const handleDayNumberChange = (e) => {
    const val = e.target.value;
    setDayNumber(val);
    const num = Number(val);
    if (!dayLabelTouched && Number.isInteger(num) && num >= 1) {
      setDayLabel(`Day ${num}`);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setLocalError('');

    const parsedDay = Number(dayNumber);
    if (!Number.isInteger(parsedDay) || parsedDay < 1 || parsedDay > 999) {
      setLocalError('Day number must be a whole number (1 or greater).');
      return;
    }

    const cleanTitle = title.trim();
    if (cleanTitle.length < 2) {
      setLocalError('Course title must be at least 2 characters.');
      return;
    }

    const cleanMentor = mentor.trim();
    if (cleanMentor.length < 2) {
      setLocalError('Mentor name must be at least 2 characters.');
      return;
    }

    const parsedPrice = Number(price);
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0 || parsedPrice > 100000) {
      setLocalError('Please enter a valid non-negative price.');
      return;
    }

    if (!isSafeUrlInput(imageUrl)) {
      setLocalError('Image URL must start with "/", "http://", or "https://".');
      return;
    }
    if (!isSafeUrlInput(videoUrl)) {
      setLocalError('Video URL must start with "/", "http://", or "https://".');
      return;
    }

    const cleanDescription = description.trim();
    if (cleanDescription.length < 5) {
      setLocalError('Description must be at least 5 characters.');
      return;
    }

    const topics = topicsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    if (topics.length === 0) {
      setLocalError('Please provide at least one topic (one per line).');
      return;
    }

    onSave(
      course?._id || null,
      {
        dayNumber: parsedDay,
        dayLabel: dayLabel.trim() || `Day ${parsedDay}`,
        title: cleanTitle,
        mentor: cleanMentor,
        price: Math.round(parsedPrice),
        imageUrl: trimmedImage,
        videoUrl: videoUrl.trim(),
        description: cleanDescription,
        topics,
        isActive,
      }
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#000000]/65 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[580px] max-h-[90vh] overflow-y-auto bg-[#ffffff] text-[#000000] border border-[#e5e5e5] rounded-2xl p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#e5e5e5]">
          <div>
            <span className="block font-body text-[11px] font-bold uppercase tracking-wider text-[#ff6100]">
              {isEditing ? dayLabel || `Day ${dayNumber}` : 'NEW COURSE'}
            </span>
            <h2 className="font-heading font-bold text-xl text-[#000000]">
              {isEditing ? 'Edit Course Details' : 'Add New Course'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-full text-[#525252] hover:bg-[#f8f8f8] hover:text-[#000000] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {localError && (
            <div className="font-body text-xs font-medium text-[#000000] bg-[#f8f8f8] border border-[#ff6100] rounded-lg px-3 py-2">
              {localError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="admin-course-day-number"
                className="block font-body text-xs font-semibold text-[#000000] mb-1"
              >
                Day Number
              </label>
              <input
                id="admin-course-day-number"
                type="number"
                min={1}
                max={999}
                required
                value={dayNumber}
                onChange={handleDayNumberChange}
                className="w-full font-body text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3 py-2 text-[#000000] focus:outline-none focus:border-[#ff6100]"
              />
            </div>

            <div>
              <label
                htmlFor="admin-course-day-label"
                className="block font-body text-xs font-semibold text-[#000000] mb-1"
              >
                Day Label
              </label>
              <input
                id="admin-course-day-label"
                type="text"
                required
                value={dayLabel}
                onChange={(e) => {
                  setDayLabelTouched(true);
                  setDayLabel(e.target.value);
                }}
                placeholder="e.g. Day 10"
                className="w-full font-body text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3 py-2 text-[#000000] focus:outline-none focus:border-[#ff6100]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="admin-course-title"
              className="block font-body text-xs font-semibold text-[#000000] mb-1"
            >
              Course Title
            </label>
            <input
              id="admin-course-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Day 10: Performance Ads & Scaling"
              className="w-full font-body text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3 py-2 text-[#000000] focus:outline-none focus:border-[#ff6100]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="admin-course-mentor"
                className="block font-body text-xs font-semibold text-[#000000] mb-1"
              >
                Mentor Name
              </label>
              <input
                id="admin-course-mentor"
                type="text"
                required
                value={mentor}
                onChange={(e) => setMentor(e.target.value)}
                placeholder="Mentor full name"
                className="w-full font-body text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3 py-2 text-[#000000] focus:outline-none focus:border-[#ff6100]"
              />
            </div>

            <div>
              <label
                htmlFor="admin-course-price"
                className="block font-body text-xs font-semibold text-[#000000] mb-1"
              >
                Price (₹)
              </label>
              <input
                id="admin-course-price"
                type="number"
                min={0}
                max={100000}
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full font-body text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3 py-2 text-[#000000] focus:outline-none focus:border-[#ff6100]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="admin-course-image-url"
              className="block font-body text-xs font-semibold text-[#000000] mb-1"
            >
              Course Card Image URL
            </label>
            <div className="flex items-center gap-3">
              <input
                id="admin-course-image-url"
                type="text"
                value={imageUrl}
                onChange={(e) => {
                  setImageUrl(e.target.value);
                  setFailedPreviewUrl('');
                }}
                placeholder="/covers/Day-1.png or https://..."
                className="flex-1 font-body text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3 py-2 text-[#000000] focus:outline-none focus:border-[#ff6100]"
              />
              <div className="w-16 h-11 rounded-lg border border-[#e5e5e5] bg-[#f8f8f8] overflow-hidden flex items-center justify-center shrink-0">
                {canShowLiveImage ? (
                  <img
                    src={trimmedImage}
                    alt="Course card preview"
                    onError={() => setFailedPreviewUrl(trimmedImage)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <ImageIcon className="w-4 h-4 text-[#525252]" />
                )}
              </div>
            </div>
          </div>

          <div>
            <label
              htmlFor="admin-course-video"
              className="block font-body text-xs font-semibold text-[#000000] mb-1"
            >
              Course Video URL (optional)
            </label>
            <input
              id="admin-course-video"
              type="text"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="https://youtu.be/... or https://.../session.mp4"
              className="w-full font-body text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3 py-2 text-[#000000] focus:outline-none focus:border-[#ff6100]"
            />
          </div>

          <div>
            <label
              htmlFor="admin-course-description"
              className="block font-body text-xs font-semibold text-[#000000] mb-1"
            >
              Description
            </label>
            <textarea
              id="admin-course-description"
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what learners will master in this session..."
              className="w-full font-body text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3 py-2 text-[#000000] focus:outline-none focus:border-[#ff6100]"
            />
          </div>

          <div>
            <label
              htmlFor="admin-course-topics"
              className="block font-body text-xs font-semibold text-[#000000] mb-1"
            >
              Topics (one per line)
            </label>
            <textarea
              id="admin-course-topics"
              rows={4}
              required
              value={topicsText}
              onChange={(e) => setTopicsText(e.target.value)}
              placeholder={'Topic 1\nTopic 2\nTopic 3'}
              className="w-full font-body text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3 py-2 text-[#000000] focus:outline-none focus:border-[#ff6100]"
            />
          </div>

          <label className="flex items-center gap-2.5 font-body text-sm text-[#000000] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="w-4 h-4 accent-[#ff6100]"
            />
            <span className="font-semibold">Course Active (visible &amp; available)</span>
          </label>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="font-body text-sm font-semibold border border-[#e5e5e5] text-[#000000] hover:bg-[#f8f8f8] px-4 py-2 rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="font-body text-sm font-bold bg-[#ff6100] hover:bg-[#000000] disabled:opacity-60 text-[#ffffff] px-5 py-2 rounded-lg transition-colors cursor-pointer"
            >
              {saving ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Course'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function DeleteCourseModal({ course, onClose, onConfirm, deleting }) {
  return (
    <div
      className="fixed inset-0 z-50 bg-[#000000]/65 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[440px] bg-[#ffffff] text-[#000000] border border-[#e5e5e5] rounded-2xl p-6 shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-[#ff6100] text-[#ffffff] flex items-center justify-center shrink-0">
              <Trash2 className="w-5 h-5" />
            </span>
            <div>
              <span className="block font-body text-[11px] font-bold uppercase tracking-wider text-[#ff6100]">
                {course.dayLabel || `Day ${course.dayNumber}`}
              </span>
              <h2 className="font-heading font-bold text-lg text-[#000000]">
                Delete Course?
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-full text-[#525252] hover:bg-[#f8f8f8] hover:text-[#000000] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="bg-[#f8f8f8] border border-[#e5e5e5] rounded-xl p-3.5 space-y-1">
          <p className="font-heading font-bold text-sm text-[#000000]">{course.title}</p>
          <p className="font-body text-xs text-[#525252]">Mentor: {course.mentor}</p>
        </div>

        <p className="font-body text-xs sm:text-sm text-[#525252] leading-relaxed">
          This will permanently delete this course from MongoDB and remove it from the
          public website schedule. This action cannot be undone.
        </p>

        <div className="flex items-center justify-end gap-2.5 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="font-body text-sm font-semibold border border-[#e5e5e5] text-[#000000] hover:bg-[#f8f8f8] px-4 py-2 rounded-lg cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={deleting}
            onClick={() => onConfirm(course)}
            className="font-body text-sm font-bold bg-[#000000] hover:bg-[#ff6100] disabled:opacity-60 text-[#ffffff] px-5 py-2 rounded-lg transition-colors cursor-pointer"
          >
            {deleting ? 'Deleting...' : 'Delete Course'}
          </button>
        </div>
      </div>
    </div>
  );
}

export function ManageAccessModal({
  user,
  availableDayNumbers = DEFAULT_DAY_NUMBERS,
  onClose,
  onSave,
  saving,
}) {
  const dayOptions = Array.from(
    new Set([...DEFAULT_DAY_NUMBERS, ...(availableDayNumbers || [])])
  ).sort((a, b) => a - b);

  const [hasFullBundle, setHasFullBundle] = useState(Boolean(user.hasFullBundle));
  const [selectedDays, setSelectedDays] = useState(
    Array.isArray(user.purchasedCourses) ? [...user.purchasedCourses] : []
  );

  const toggleDay = (dayNum) => {
    setHasFullBundle(false);
    setSelectedDays((prev) =>
      prev.includes(dayNum)
        ? prev.filter((d) => d !== dayNum)
        : [...prev, dayNum].sort((a, b) => a - b)
    );
  };

  const handleBundleToggle = () => {
    setHasFullBundle((prev) => {
      const next = !prev;
      setSelectedDays(next ? [...dayOptions] : []);
      return next;
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#000000]/65 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[460px] bg-[#ffffff] text-[#000000] border border-[#e5e5e5] rounded-2xl p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#e5e5e5]">
          <div className="min-w-0">
            <span className="block font-body text-[11px] font-bold uppercase tracking-wider text-[#ff6100]">
              Student Access Control
            </span>
            <h2 className="font-heading font-bold text-xl text-[#000000] truncate">
              {user.name}
            </h2>
            <p className="font-body text-xs text-[#525252] truncate">{user.email}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-full text-[#525252] hover:bg-[#f8f8f8] hover:text-[#000000] flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          <button
            type="button"
            onClick={handleBundleToggle}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border text-left transition-colors cursor-pointer ${
              hasFullBundle
                ? 'bg-[#000000] text-[#ffffff] border-[#000000]'
                : 'bg-[#f8f8f8] text-[#000000] border-[#e5e5e5] hover:border-[#ff6100]'
            }`}
          >
            <div>
              <span className="block font-heading font-bold text-sm">
                Full Program Bundle
              </span>
              <span
                className={`block font-body text-xs ${
                  hasFullBundle ? 'text-[#e5e5e5]' : 'text-[#525252]'
                }`}
              >
                Unlocks all {dayOptions.length} active day sessions
              </span>
            </div>
            <span
              className={`w-5 h-5 rounded flex items-center justify-center border ${
                hasFullBundle
                  ? 'bg-[#ff6100] border-[#ff6100] text-[#ffffff]'
                  : 'bg-[#ffffff] border-[#e5e5e5]'
              }`}
            >
              {hasFullBundle && <Check className="w-3.5 h-3.5" />}
            </span>
          </button>

          <div>
            <span className="block font-body text-xs font-semibold text-[#000000] mb-2">
              Individual Day Sessions
            </span>
            <div className="grid grid-cols-3 gap-2 max-h-48 overflow-y-auto pr-1">
              {dayOptions.map((dayNum) => {
                const active = hasFullBundle || selectedDays.includes(dayNum);
                return (
                  <button
                    key={dayNum}
                    type="button"
                    onClick={() => toggleDay(dayNum)}
                    className={`font-body text-xs font-semibold py-2 px-3 rounded-lg border transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                      active
                        ? 'bg-[#ff6100] text-[#ffffff] border-[#ff6100]'
                        : 'bg-[#f8f8f8] text-[#000000] border-[#e5e5e5] hover:border-[#000000]'
                    }`}
                  >
                    {active && <Check className="w-3.5 h-3.5" />}
                    <span>Day {dayNum}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => {
                setHasFullBundle(false);
                setSelectedDays([]);
              }}
              className="font-body text-xs font-semibold text-[#525252] hover:text-[#ff6100] underline cursor-pointer"
            >
              Revoke All Access
            </button>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="font-body text-sm font-semibold border border-[#e5e5e5] text-[#000000] hover:bg-[#f8f8f8] px-4 py-2 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() =>
                  onSave(user.id, {
                    hasFullBundle,
                    purchasedCourses: hasFullBundle ? dayOptions : selectedDays,
                  })
                }
                className="font-body text-sm font-bold bg-[#ff6100] hover:bg-[#000000] disabled:opacity-60 text-[#ffffff] px-5 py-2 rounded-lg transition-colors cursor-pointer"
              >
                {saving ? 'Updating...' : 'Save Access'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function DeleteEnrollmentModal({ enrollment, onClose, onConfirm, deleting }) {
  const isBundle = Boolean(
    enrollment.isBundle || enrollment.purchaseType === 'bundle_9_day'
  );
  const courseLabel = isBundle ? 'All Bundle Courses' : enrollment.courseTitle;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#000000]/65 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-enrollment-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[440px] bg-[#ffffff] text-[#000000] border border-[#e5e5e5] rounded-2xl p-6 shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-[#ff6100] text-[#ffffff] flex items-center justify-center shrink-0">
              <Trash2 className="w-5 h-5" />
            </span>
            <div>
              <span className="block font-body text-[11px] font-bold uppercase tracking-wider text-[#ff6100]">
                Confirm Delete
              </span>
              <h2
                id="delete-enrollment-title"
                className="font-heading font-bold text-lg text-[#000000]"
              >
                Delete this order?
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-full text-[#525252] hover:bg-[#f8f8f8] hover:text-[#000000] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="bg-[#f8f8f8] border border-[#e5e5e5] rounded-xl p-3.5 space-y-1">
          <p className="font-heading font-bold text-sm text-[#000000]">
            {enrollment.fullName}
          </p>
          <p className="font-body text-xs text-[#525252]">{enrollment.email}</p>
          <p className="font-body text-xs font-semibold text-[#000000] pt-1">
            {courseLabel} &bull; ₹{Number(enrollment.amount || 0).toLocaleString('en-IN')}
          </p>
          <p className="font-mono text-[11px] text-[#525252] truncate">
            Order: {enrollment.razorpayOrderId}
          </p>
        </div>

        <p className="font-body text-xs sm:text-sm text-[#525252] leading-relaxed">
          Are you sure you want to delete this enrollment record? Click{' '}
          <strong className="text-[#000000]">Yes</strong> to remove it from MongoDB or{' '}
          <strong className="text-[#000000]">No</strong> to keep it.
        </p>

        <div className="flex items-center justify-end gap-2.5 pt-1">
          <button
            type="button"
            disabled={deleting}
            onClick={onClose}
            className="font-body text-sm font-semibold border border-[#e5e5e5] text-[#000000] hover:bg-[#f8f8f8] disabled:opacity-60 px-5 py-2 rounded-lg cursor-pointer"
          >
            No
          </button>
          <button
            type="button"
            disabled={deleting}
            onClick={() => onConfirm(enrollment)}
            className="font-body text-sm font-bold bg-[#ff6100] hover:bg-[#000000] disabled:opacity-60 text-[#ffffff] px-6 py-2 rounded-lg transition-colors cursor-pointer"
          >
            {deleting ? 'Deleting...' : 'Yes'}
          </button>
        </div>
      </div>
    </div>
  );
}
