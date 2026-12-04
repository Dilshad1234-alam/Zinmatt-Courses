import { useState } from 'react';
import { Star, X } from 'lucide-react';
import { WHY_STUDY_ICON_OPTIONS } from '../data/homepageDefaults';

const isSafeImageInput = (value) => {
  const url = String(value || '').trim();
  if (!url) return true;
  if (url.startsWith('/') && !url.startsWith('//')) return true;
  return /^https?:\/\//i.test(url);
};

export function HighlightCardModal({ initialItem, onClose, onSave }) {
  const isEditing = Boolean(initialItem);
  const [label, setLabel] = useState(initialItem?.label || '');
  const [value, setValue] = useState(initialItem?.value || '');
  const [err, setErr] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!label.trim() || !value.trim()) {
      setErr('Both label and value are required.');
      return;
    }
    onSave({ label: label.trim(), value: value.trim() });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#000000]/65 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[440px] bg-[#ffffff] text-[#000000] border border-[#e5e5e5] rounded-2xl p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 border-b border-[#e5e5e5]">
          <h3 className="font-heading font-bold text-lg text-[#000000]">
            {isEditing ? 'Edit Highlight Card' : 'Add Highlight Card'}
          </h3>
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
          {err && (
            <div className="font-body text-xs font-medium text-[#000000] bg-[#f8f8f8] border border-[#ff6100] rounded-lg px-3 py-2">
              {err}
            </div>
          )}
          <div>
            <label className="block font-body text-xs font-semibold text-[#000000] mb-1">
              Eyebrow Label
            </label>
            <input
              type="text"
              required
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="e.g. 9 Practical Days"
              className="w-full font-body text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3 py-2 text-[#000000] focus:outline-none focus:border-[#ff6100]"
            />
          </div>
          <div>
            <label className="block font-body text-xs font-semibold text-[#000000] mb-1">
              Highlight Value
            </label>
            <input
              type="text"
              required
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="e.g. ₹199 Per Day Access"
              className="w-full font-body text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3 py-2 text-[#000000] focus:outline-none focus:border-[#ff6100]"
            />
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="font-body text-sm font-semibold border border-[#e5e5e5] text-[#000000] hover:bg-[#f8f8f8] px-4 py-2 rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="font-body text-sm font-bold bg-[#ff6100] hover:bg-[#000000] text-[#ffffff] px-5 py-2 rounded-lg cursor-pointer"
            >
              {isEditing ? 'Save Card' : 'Add Card'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function WhyStudyCardModal({ initialCard, onClose, onSave, saving }) {
  const isEditing = Boolean(initialCard);
  const [iconName, setIconName] = useState(initialCard?.iconName || 'Sparkles');
  const [title, setTitle] = useState(initialCard?.title || '');
  const [description, setDescription] = useState(initialCard?.description || '');
  const [err, setErr] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (title.trim().length < 2 || description.trim().length < 5) {
      setErr('Please enter a valid title and description.');
      return;
    }
    onSave({
      id: initialCard?.id || `why-card-${Date.now()}`,
      iconName,
      title: title.trim(),
      description: description.trim(),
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
        className="w-full max-w-[480px] bg-[#ffffff] text-[#000000] border border-[#e5e5e5] rounded-2xl p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 border-b border-[#e5e5e5]">
          <h3 className="font-heading font-bold text-lg text-[#000000]">
            {isEditing ? 'Edit Why Study Card' : 'Add Why Study Card'}
          </h3>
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
          {err && (
            <div className="font-body text-xs font-medium text-[#000000] bg-[#f8f8f8] border border-[#ff6100] rounded-lg px-3 py-2">
              {err}
            </div>
          )}

          <div>
            <label className="block font-body text-xs font-semibold text-[#000000] mb-1">
              Icon
            </label>
            <select
              value={iconName}
              onChange={(e) => setIconName(e.target.value)}
              className="w-full font-body text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3 py-2 text-[#000000] focus:outline-none focus:border-[#ff6100]"
            >
              {WHY_STUDY_ICON_OPTIONS.map((icon) => (
                <option key={icon} value={icon}>
                  {icon}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-body text-xs font-semibold text-[#000000] mb-1">
              Card Title
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="High-Income Careers & Salaries"
              className="w-full font-body text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3 py-2 text-[#000000] focus:outline-none focus:border-[#ff6100]"
            />
          </div>

          <div>
            <label className="block font-body text-xs font-semibold text-[#000000] mb-1">
              Description
            </label>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explain why learners benefit from this..."
              className="w-full font-body text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3 py-2 text-[#000000] focus:outline-none focus:border-[#ff6100]"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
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
              className="font-body text-sm font-bold bg-[#ff6100] hover:bg-[#000000] disabled:opacity-60 text-[#ffffff] px-5 py-2 rounded-lg cursor-pointer"
            >
              {saving ? 'Saving...' : isEditing ? 'Save Card' : 'Add Card'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function FaqItemModal({ initialFaq, onClose, onSave, saving }) {
  const isEditing = Boolean(initialFaq);
  const [question, setQuestion] = useState(initialFaq?.question || '');
  const [answer, setAnswer] = useState(initialFaq?.answer || '');
  const [err, setErr] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (question.trim().length < 5 || answer.trim().length < 5) {
      setErr('Both question and answer must be at least 5 characters.');
      return;
    }
    onSave({
      id: initialFaq?.id || `faq-${Date.now()}`,
      question: question.trim(),
      answer: answer.trim(),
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
        className="w-full max-w-[520px] bg-[#ffffff] text-[#000000] border border-[#e5e5e5] rounded-2xl p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 border-b border-[#e5e5e5]">
          <h3 className="font-heading font-bold text-lg text-[#000000]">
            {isEditing ? 'Edit FAQ Item' : 'Add New FAQ'}
          </h3>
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
          {err && (
            <div className="font-body text-xs font-medium text-[#000000] bg-[#f8f8f8] border border-[#ff6100] rounded-lg px-3 py-2">
              {err}
            </div>
          )}

          <div>
            <label className="block font-body text-xs font-semibold text-[#000000] mb-1">
              Question
            </label>
            <input
              type="text"
              required
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Enter frequently asked question..."
              className="w-full font-body text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3 py-2 text-[#000000] focus:outline-none focus:border-[#ff6100]"
            />
          </div>

          <div>
            <label className="block font-body text-xs font-semibold text-[#000000] mb-1">
              Answer
            </label>
            <textarea
              rows={4}
              required
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Write clear, helpful answer..."
              className="w-full font-body text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3 py-2 text-[#000000] focus:outline-none focus:border-[#ff6100]"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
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
              className="font-body text-sm font-bold bg-[#ff6100] hover:bg-[#000000] disabled:opacity-60 text-[#ffffff] px-5 py-2 rounded-lg cursor-pointer"
            >
              {saving ? 'Saving...' : isEditing ? 'Save FAQ' : 'Add FAQ'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function ReviewItemModal({ initialReview, onClose, onSave, saving }) {
  const isEditing = Boolean(initialReview);
  const [name, setName] = useState(initialReview?.name || '');
  const [avatarUrl, setAvatarUrl] = useState(
    initialReview?.avatarUrl || initialReview?.avatarImage || ''
  );
  const [meta, setMeta] = useState(initialReview?.meta || '1 review');
  const [rating, setRating] = useState(Number(initialReview?.rating || 5));
  const [time, setTime] = useState(initialReview?.time || 'Recently');
  const [text, setText] = useState(initialReview?.text || '');
  const [avatarDark, setAvatarDark] = useState(Boolean(initialReview?.avatarDark));
  const [err, setErr] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !text.trim()) {
      setErr('Reviewer name and review comment are required.');
      return;
    }
    if (!isSafeImageInput(avatarUrl)) {
      setErr('Avatar URL must start with "/", "http://", or "https://".');
      return;
    }
    onSave({
      id: initialReview?.id || `review-${Date.now()}`,
      name: name.trim(),
      avatarUrl: avatarUrl.trim(),
      meta: meta.trim() || '1 review',
      rating,
      time: time.trim() || 'Recently',
      text: text.trim(),
      avatarDark,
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
        className="w-full max-w-[520px] max-h-[90vh] overflow-y-auto bg-[#ffffff] text-[#000000] border border-[#e5e5e5] rounded-2xl p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 border-b border-[#e5e5e5]">
          <h3 className="font-heading font-bold text-lg text-[#000000]">
            {isEditing ? 'Edit Google Review' : 'Add Google Review'}
          </h3>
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
          {err && (
            <div className="font-body text-xs font-medium text-[#000000] bg-[#f8f8f8] border border-[#ff6100] rounded-lg px-3 py-2">
              {err}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-body text-xs font-semibold text-[#000000] mb-1">
                Reviewer Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Ananya Verma"
                className="w-full font-body text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3 py-2 text-[#000000] focus:outline-none focus:border-[#ff6100]"
              />
            </div>

            <div>
              <label className="block font-body text-xs font-semibold text-[#000000] mb-1">
                Meta / Review Count
              </label>
              <input
                type="text"
                value={meta}
                onChange={(e) => setMeta(e.target.value)}
                placeholder="e.g. Local Guide • 16 reviews"
                className="w-full font-body text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3 py-2 text-[#000000] focus:outline-none focus:border-[#ff6100]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-body text-xs font-semibold text-[#000000] mb-1">
                Avatar Image URL (optional)
              </label>
              <input
                type="text"
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                placeholder="/images/reviews/ananya.jpg"
                className="w-full font-body text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3 py-2 text-[#000000] focus:outline-none focus:border-[#ff6100]"
              />
            </div>

            <div>
              <label className="block font-body text-xs font-semibold text-[#000000] mb-1">
                Time Label
              </label>
              <input
                type="text"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                placeholder="e.g. 2 weeks ago"
                className="w-full font-body text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3 py-2 text-[#000000] focus:outline-none focus:border-[#ff6100]"
              />
            </div>
          </div>

          <div>
            <label className="block font-body text-xs font-semibold text-[#000000] mb-1">
              Star Rating
            </label>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="p-1 cursor-pointer"
                  aria-label={`Set ${star} stars`}
                >
                  <Star
                    className={`w-5 h-5 ${
                      star <= rating
                        ? 'text-[#ff6100] fill-[#ff6100]'
                        : 'text-[#e5e5e5]'
                    }`}
                  />
                </button>
              ))}
              <span className="font-body text-xs font-bold text-[#000000] ml-2">
                {rating} / 5
              </span>
            </div>
          </div>

          <div>
            <label className="block font-body text-xs font-semibold text-[#000000] mb-1">
              Review Comment
            </label>
            <textarea
              rows={3}
              required
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Write the student's review..."
              className="w-full font-body text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3 py-2 text-[#000000] focus:outline-none focus:border-[#ff6100]"
            />
          </div>

          <label className="flex items-center gap-2 font-body text-xs font-semibold text-[#000000] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={avatarDark}
              onChange={(e) => setAvatarDark(e.target.checked)}
              className="w-4 h-4 accent-[#ff6100]"
            />
            <span>Use dark fallback avatar badge (#000000)</span>
          </label>

          <div className="flex justify-end gap-2.5 pt-2">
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
              className="font-body text-sm font-bold bg-[#ff6100] hover:bg-[#000000] disabled:opacity-60 text-[#ffffff] px-5 py-2 rounded-lg cursor-pointer"
            >
              {saving ? 'Saving...' : isEditing ? 'Save Review' : 'Add Review'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
