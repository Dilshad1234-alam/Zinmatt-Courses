import { useEffect, useRef, useState } from 'react';
import {
  Award,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Globe,
  GraduationCap,
  Layers,
  MoreVertical,
  PlayCircle,
  SearchX,
  ShoppingCart,
  Sparkles,
  Star,
  Trash2,
  TrendingUp,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import {
  fullProgramDetails,
  googleReviews,
  programDays,
  whyStudyCards,
} from '../data/coursesData';

const whyStudyIconMap = {
  TrendingUp,
  Layers,
  Globe,
  Sparkles,
};

const programFaqs = [
  {
    id: 'faq-enroll',
    question: 'How can I enroll in an individual day or the complete 9-Day Business & Career Program?',
    answer:
      'You can join any individual day session (Day 1 to Day 9) at ₹199 per day or unlock the full 9-Day Business & Career Program bundle at ₹999 directly from the program section, select your option, and complete enrollment seamlessly.',
  },
  {
    id: 'faq-mentors',
    question: 'Who are the mentors leading the 9-Day Business & Career Program?',
    answer:
      'Each day is led by practical mentors and domain practitioners—including Saurav Kumar (Digital Product Selling Business & Google Business Profile / SMM), Randheer Rawat (E-commerce & Quick Commerce), Chandan Singh (Marketplace Business), Nitish Prakash Surya (Digital Creator & Online Coaching), Sanjogita Lahiri (Artificial Intelligence), and Manish Rawat (Freelancing & Agency, Online Coaching, and Recap, Business Opportunities & Awards).',
  },
  {
    id: 'faq-experience',
    question: 'Do I need prior coding, marketing, or business experience?',
    answer:
      'No prior coding or advanced technical background is required. The 9-day roadmap starts from fundamentals and walks step-by-step through practical execution across digital products, e-commerce, marketplaces, creator content, AI workflows, freelancing, and coaching.',
  },
  {
    id: 'faq-topics',
    question: 'What topics are covered across the 9 days?',
    answer:
      'Day 1 covers Digital Product Selling Business, Day 2 covers E-commerce & Quick Commerce, Day 3 covers Marketplace Business, Day 4 covers Becoming a Digital Creator, Day 5 covers Google Business Profile & SMM, Day 6 covers Artificial Intelligence (AI), Day 7 covers Freelancing & Agency, Day 8 covers Online Coaching Business, and Day 9 covers Recap, Business Opportunities & Awards.',
  },
  {
    id: 'faq-upgrade',
    question: 'Can I start with a single day at ₹199 and upgrade to the full ₹999 bundle?',
    answer:
      'Yes. Learners can start with a specific day at ₹199 to explore a topic or choose the complete 9-day bundle at ₹999 to get structured access across all nine days of the program.',
  },
  {
    id: 'faq-counseling',
    question: 'How can I get guidance if I am unsure which track fits me best?',
    answer:
      'You can click Get Free Counseling right above this section to speak with a Zinmatt advisor and map out your 9-day learning plan for jobs, freelancing, or starting an online business.',
  },
];

export function ReviewAvatar({ review }) {
  const [imgFailed, setImgFailed] = useState(false);

  if (imgFailed || !review.avatarImage) {
    return (
      <span
        className={`w-9 h-9 rounded-full font-body text-xs font-bold text-[#ffffff] flex items-center justify-center shrink-0 ${
          review.avatarDark ? 'bg-[#000000]' : 'bg-[#ff6100]'
        }`}
      >
        {review.initial}
      </span>
    );
  }

  return (
    <div className="w-9 h-9 rounded-full overflow-hidden border border-[#e5e5e5] bg-[#f8f8f8] shrink-0">
      <img
        src={review.avatarImage}
        alt={review.name}
        loading="lazy"
        decoding="async"
        onError={() => setImgFailed(true)}
        className="w-full h-full object-cover object-top"
      />
    </div>
  );
}

function DayCoverVisual({
  day,
  className = 'w-full h-full object-cover object-top block',
  eager = false,
}) {
  const imageSrc = day.coverImage || day.image;
  const [failedSrc, setFailedSrc] = useState(null);
  const imgFailed = failedSrc === imageSrc;

  if (imgFailed) {
    return (
      <div className="w-full h-full bg-[#000000] text-[#ffffff] p-4 flex flex-col justify-between select-none">
        <div className="flex items-center justify-between gap-2">
          <span className="bg-[#ff6100] text-[#ffffff] font-body text-[10px] font-bold uppercase px-2 py-0.5 rounded-full">
            {day.dayLabel}
          </span>
          <span className="font-body text-[10px] font-semibold text-[#e5e5e5] truncate">
            {day.mentor}
          </span>
        </div>
        <p className="font-heading font-bold text-xs sm:text-sm text-[#ffffff] leading-snug line-clamp-2">
          {day.shortTitle}
        </p>
      </div>
    );
  }

  return (
    <img
      src={imageSrc}
      alt={day.title}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setFailedSrc(imageSrc)}
      className={className}
    />
  );
}

const getArcSlotStyle = (diff) => {
  if (diff === 0) {
    return {
      transform: 'translateX(0px) translateY(-12px) rotate(0deg) scale(1.03)',
      zIndex: 30,
      opacity: 1,
    };
  }
  if (diff === -1) {
    return {
      transform:
        'translateX(calc(var(--arc-x1) * -1)) translateY(14px) rotate(-7deg) scale(0.95)',
      zIndex: 20,
      opacity: 1,
    };
  }
  if (diff === 1) {
    return {
      transform: 'translateX(var(--arc-x1)) translateY(14px) rotate(7deg) scale(0.95)',
      zIndex: 20,
      opacity: 1,
    };
  }
  if (diff === -2) {
    return {
      transform:
        'translateX(calc(var(--arc-x2) * -1)) translateY(44px) rotate(-13deg) scale(0.88)',
      zIndex: 10,
      opacity: 1,
    };
  }
  if (diff === 2) {
    return {
      transform: 'translateX(var(--arc-x2)) translateY(44px) rotate(13deg) scale(0.88)',
      zIndex: 10,
      opacity: 1,
    };
  }
  if (diff === -3) {
    return {
      transform:
        'translateX(calc(var(--arc-x3) * -1)) translateY(84px) rotate(-18deg) scale(0.8)',
      zIndex: 5,
      opacity: 0,
    };
  }
  if (diff === 3) {
    return {
      transform: 'translateX(var(--arc-x3)) translateY(84px) rotate(18deg) scale(0.8)',
      zIndex: 5,
      opacity: 0,
    };
  }
  return {
    transform: 'translateX(0px) translateY(105px) rotate(0deg) scale(0.75)',
    zIndex: 0,
    opacity: 0,
  };
};

export function ProgramShowcaseSection({
  activeIndex,
  setActiveIndex,
  isProgramInCart,
  onSelectProgram,
  onViewDayDetails,
  showHeader = true,
}) {
  const selectedDay = programDays[activeIndex] || programDays[0];

  const handleStepArc = (direction) => {
    setActiveIndex((prev) => (prev + direction + programDays.length) % programDays.length);
  };

  return (
    <section
      id="bundle"
      className="bg-[#f8f8f8] pt-8 pb-6 sm:pt-10 sm:pb-8 md:pb-10 border-b border-[#e5e5e5]"
    >
      <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-8 lg:px-12">
        {showHeader && (
          <div className="text-center max-w-3xl mx-auto mb-4 sm:mb-6">
            <h2 className="font-heading font-bold text-3xl sm:text-4xl text-black tracking-tight">
              The Complete 9-Day Business &amp; Career Program
            </h2>
            <p className="font-body text-sm sm:text-base text-[#525252] mt-2 leading-relaxed">
              Click any Day card in the arc to inspect its mentor and 5 core topics—covering digital
              products, e-commerce, marketplaces, creator growth, AI, freelancing, and coaching.
            </p>
          </div>
        )}

        {/* Balanced Two-Column Desktop Layout: Open Left Details + Right 5-Card Arc Deck */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* LEFT COLUMN: Open, Unboxed Dynamic Day Details + Buy Full Bundle */}
          <div className="lg:col-span-5 order-2 lg:order-1 transition-opacity duration-300 ease-out">
            {/* Top Meta Row */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#e5e5e5]">
              <div className="flex flex-wrap items-center gap-2">
                <span className="bg-[#ff6100] text-[#ffffff] font-body text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full">
                  {selectedDay.dayLabel} OF 9
                </span>
                <span className="font-body text-xs font-semibold text-[#000000] bg-[#ffffff] border border-[#e5e5e5] px-3 py-1 rounded-full inline-flex items-center gap-1.5">
                  <UserCheck className="w-3.5 h-3.5 text-[#ff6100]" />
                  <span>Mentor: {selectedDay.mentor}</span>
                </span>
              </div>

              <span className="font-body text-xs font-semibold text-[#525252] bg-[#ffffff] border border-[#e5e5e5] px-3 py-1 rounded-lg">
                5 Core Topics
              </span>
            </div>

            {/* Selected Day Title & Mentor */}
            <div className="mt-4 transition-opacity duration-300 ease-out">
              <h3 className="font-heading font-bold text-2xl sm:text-3xl text-[#000000] leading-tight min-h-[3.5rem] sm:min-h-[4.25rem]">
                {selectedDay.title}
              </h3>

              <p className="font-body text-sm font-semibold text-[#ff6100] mt-1.5">
                Mentor: <span className="text-[#000000]">{selectedDay.mentor}</span>
              </p>

              <p className="font-body text-sm text-[#525252] mt-2 leading-relaxed min-h-[2.75rem]">
                {selectedDay.description}
              </p>
            </div>

            {/* All 5 Bullet Points with #ff6100 Markers */}
            <div className="mt-4 transition-opacity duration-300 ease-out">
              <p className="font-body text-[11px] font-bold uppercase tracking-wider text-[#525252] mb-2">
                What You Will Cover on {selectedDay.dayLabel}
              </p>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {selectedDay.topics.map((topic, idx) => (
                  <li
                    key={`topic-slot-${idx}`}
                    className={`flex items-center gap-2.5 bg-[#ffffff] border border-[#e5e5e5] rounded-xl px-3.5 py-2 transition-colors duration-200 ${
                      idx === selectedDay.topics.length - 1 ? 'sm:col-span-2' : ''
                    }`}
                  >
                    <span className="w-5 h-5 rounded-full bg-[#ff6100] text-[#ffffff] flex items-center justify-center shrink-0">
                      <Check className="w-3 h-3 stroke-[2.75]" />
                    </span>
                    <span className="font-body text-xs sm:text-sm font-medium text-[#111111] leading-snug">
                      {topic}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Quick Day Selector Pills (Day 1 - Day 9) */}
            <div className="mt-4 pt-3 border-t border-[#e5e5e5]">
              <p className="font-body text-[11px] font-bold uppercase tracking-wider text-[#525252] mb-2">
                Jump to Any Day (Day 1 – Day 9)
              </p>
              <div className="flex flex-wrap gap-1.5">
                {programDays.map((day, idx) => {
                  const isCurrent = idx === activeIndex;
                  return (
                    <button
                      key={day.id}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      className={`font-body text-xs font-semibold px-3 py-1.5 rounded-lg border transition-colors cursor-pointer ${
                        isCurrent
                          ? 'bg-[#ff6100] border-[#ff6100] text-[#ffffff]'
                          : 'bg-[#ffffff] border-[#e5e5e5] text-[#000000] hover:border-[#ff6100]'
                      }`}
                    >
                      {day.dayLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Buy Full Bundle Button + View Day Details + Bundle Price */}
            <div className="mt-4 pt-4 border-t border-[#e5e5e5] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={onSelectProgram}
                  className="bg-[#ff6100] hover:bg-[#000000] text-[#ffffff] font-body font-semibold px-6 py-3 rounded-xl transition-all duration-200 cursor-pointer"
                >
                  {isProgramInCart
                    ? `Buy Full Bundle • ₹${fullProgramDetails.price} (In Cart →)`
                    : `Buy Full Bundle • ₹${fullProgramDetails.price}`}
                </button>

                <a
                  href={`/courses/${selectedDay.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onViewDayDetails?.(selectedDay);
                  }}
                  className="inline-flex items-center justify-center bg-[#ffffff] border border-[#e5e5e5] hover:border-[#000000] text-[#000000] font-body font-semibold text-xs sm:text-sm px-4 py-3 rounded-xl transition-colors cursor-pointer"
                >
                  View {selectedDay.dayLabel} Details
                </a>
              </div>

              <div className="font-body text-xs sm:text-sm text-[#525252] flex flex-wrap items-center gap-2">
                <span className="bg-[#000000] text-[#ffffff] text-[11px] font-bold px-2.5 py-1 rounded-full">
                  All 9 Days Bundle
                </span>
                <strong className="text-[#ff6100] text-lg font-extrabold">
                  ₹{fullProgramDetails.price}
                </strong>
                <span className="text-xs text-[#525252] line-through">
                  ₹{fullProgramDetails.originalValue.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Clean 5-Card Interactive Curved Overlapping Deck (Taller Cards, No Clipping) */}
          <div className="lg:col-span-7 order-1 lg:order-2 flex flex-col items-center overflow-visible">
            <div className="arc-stage relative w-full overflow-visible h-[410px] sm:h-[450px] md:h-[480px] flex items-center justify-center">
              {programDays.map((day, idx) => {
                const total = programDays.length;
                let diff = (idx - activeIndex + total) % total;
                if (diff > total / 2) diff -= total;

                const isVisible = Math.abs(diff) <= 2;
                const isSelected = diff === 0;
                const slotStyle = getArcSlotStyle(diff);

                return (
                  <button
                    key={day.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-pressed={isSelected}
                    aria-hidden={!isVisible}
                    tabIndex={isVisible ? 0 : -1}
                    style={slotStyle}
                    className={`will-change-transform absolute w-44 sm:w-52 md:w-56 rounded-2xl bg-[#ffffff] border-2 overflow-hidden text-left transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isVisible ? 'pointer-events-auto cursor-pointer' : 'pointer-events-none'
                    } ${
                      isSelected
                        ? 'border-[#ff6100] shadow-2xl'
                        : 'border-[#e5e5e5] hover:border-[#ff6100] shadow-lg'
                    }`}
                  >
                    <div className="relative h-36 sm:h-40 md:h-44 w-full bg-[#000000] overflow-hidden">
                      <DayCoverVisual
                        day={day}
                        eager
                        className="w-full h-full object-cover object-top block"
                      />
                      {isSelected && (
                        <span className="absolute top-2.5 right-2.5 bg-[#ff6100] text-[#ffffff] font-body text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full shadow">
                          SELECTED
                        </span>
                      )}
                    </div>

                    <div className="p-4">
                      <span className="inline-block font-body text-[10px] font-bold uppercase tracking-wider text-[#ff6100] mb-1">
                        {day.dayLabel} • LIVE / RECORDED
                      </span>
                      <h3 className="font-heading font-bold text-sm sm:text-base text-[#000000] leading-snug min-h-[3.75rem]">
                        {day.title}
                      </h3>
                      <div className="mt-3 pt-2.5 border-t border-[#e5e5e5] flex items-center justify-between gap-2">
                        <span className="font-body text-xs font-medium text-[#525252] truncate">
                          {day.mentor}
                        </span>
                        <span className="font-body text-sm font-extrabold text-[#ff6100] shrink-0">
                          ₹{day.price ?? 199}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Arc Controls & 1 / 9 Counter */}
            <div className="flex items-center justify-center gap-3 mt-1">
              <button
                type="button"
                onClick={() => handleStepArc(-1)}
                aria-label="Previous day in arc"
                className="w-9 h-9 rounded-full bg-[#ffffff] border border-[#e5e5e5] hover:border-[#ff6100] hover:text-[#ff6100] text-[#000000] flex items-center justify-center transition-colors cursor-pointer shadow-xs"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <span className="font-body text-xs sm:text-sm font-medium text-[#525252] bg-[#ffffff] border border-[#e5e5e5] px-4 py-1.5 rounded-full">
                <strong className="text-[#000000] font-bold">{activeIndex + 1}</strong> /{' '}
                {programDays.length} • Click any card to inspect
              </span>

              <button
                type="button"
                onClick={() => handleStepArc(1)}
                aria-label="Next day in arc"
                className="w-9 h-9 rounded-full bg-[#ffffff] border border-[#e5e5e5] hover:border-[#ff6100] hover:text-[#ff6100] text-[#000000] flex items-center justify-center transition-colors cursor-pointer shadow-xs"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const PAYMENTS_API_BASE = 'http://localhost:5000/api/payments';

const loadRazorpayScript = () =>
  new Promise((resolve) => {
    if (typeof window !== 'undefined' && window.Razorpay) {
      resolve(true);
      return;
    }
    const existing = document.querySelector(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );
    if (existing) {
      existing.addEventListener('load', () => resolve(true), { once: true });
      existing.addEventListener('error', () => resolve(false), { once: true });
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

export function InlineModal({
  modalState,
  onClose,
  cartItems,
  onRemoveFromCart,
  onClearCart,
  onSelectProgram,
  onSelectDayForCart,
  onPurchaseSuccess,
  onOpenPreview,
}) {
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [checkoutDone, setCheckoutDone] = useState(false);
  const [loginDone, setLoginDone] = useState(false);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState(() => {
    try {
      return window.localStorage.getItem('zinmatt_learner_email') || '';
    } catch {
      return '';
    }
  });
  const [isPaying, setIsPaying] = useState(false);
  const [paymentError, setPaymentError] = useState('');
  const [purchasedDayIdForPreview, setPurchasedDayIdForPreview] = useState(null);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const cartTotal = cartItems.reduce((sum, item) => sum + item.price, 0);

  const handleRazorpayCheckout = async (e) => {
    e.preventDefault();
    setPaymentError('');

    const cleanName = fullName.trim();
    const cleanPhone = phone.trim();
    const cleanEmail = email.trim();

    if (!cleanName) {
      setPaymentError('Please enter your full name.');
      return;
    }
    if (cleanPhone.replace(/\D/g, '').length < 10) {
      setPaymentError('Please enter a valid 10-digit WhatsApp / mobile number.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setPaymentError('Please enter a valid email address.');
      return;
    }

    try {
      window.localStorage.setItem('zinmatt_learner_email', cleanEmail);
    } catch {
      // Ignore storage failures
    }

    const orderedDayIds = cartItems.some((item) => item.id === fullProgramDetails.id)
      ? programDays.map((dayItem) => dayItem.id)
      : cartItems.map((item) => item.id);

    setIsPaying(true);
    try {
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded || !window.Razorpay) {
        throw new Error('Unable to load Razorpay Checkout SDK. Please check your connection.');
      }

      const orderRes = await fetch(`${PAYMENTS_API_BASE}/create-order`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: cartTotal,
          currency: 'INR',
          dayIds: orderedDayIds,
          items: cartItems,
          fullName: cleanName,
          phone: cleanPhone,
          email: cleanEmail,
          customer: {
            name: cleanName,
            phone: cleanPhone,
            email: cleanEmail,
          },
        }),
      });

      const orderPayload = await orderRes.json().catch(() => ({}));
      if (!orderRes.ok) {
        throw new Error(orderPayload.message || orderPayload.error || 'Failed to create payment order.');
      }

      const orderObj = orderPayload.order || orderPayload.data || orderPayload;
      const razorpayKey =
        orderPayload.key ||
        orderPayload.keyId ||
        orderPayload.razorpayKey ||
        orderObj.key ||
        import.meta.env.VITE_RAZORPAY_KEY_ID ||
        '';
      const razorpayOrderId =
        orderObj.id || orderPayload.orderId || orderPayload.razorpayOrderId || '';

      if (!razorpayKey || !razorpayOrderId) {
        throw new Error('Payment gateway order configuration is incomplete from server.');
      }

      const options = {
        key: razorpayKey,
        amount: orderObj.amount || cartTotal * 100,
        currency: orderObj.currency || 'INR',
        name: 'Zinmatt Courses',
        description:
          cartItems.length === 1
            ? cartItems[0].title
            : `Zinmatt 9-Day Program (${cartItems.length} items)`,
        order_id: razorpayOrderId,
        prefill: {
          name: cleanName,
          email: cleanEmail,
          contact: cleanPhone,
        },
        config: {
          display: {
            blocks: {
              upi: {
                name: 'Pay via UPI / PhonePe',
                instruments: [{ method: 'upi' }],
              },
            },
            sequence: ['block.upi', 'card', 'netbanking'],
            preferences: { show_default_blocks: true },
          },
        },
        theme: { color: '#ff6100' },
        modal: {
          ondismiss: () => {
            setIsPaying(false);
          },
        },
        handler: async (razorpayResponse) => {
          try {
            const verifyRes = await fetch(`${PAYMENTS_API_BASE}/verify`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: razorpayResponse.razorpay_order_id,
                razorpay_payment_id: razorpayResponse.razorpay_payment_id,
                razorpay_signature: razorpayResponse.razorpay_signature,
                dayIds: orderedDayIds,
                email: cleanEmail,
                fullName: cleanName,
                phone: cleanPhone,
                amount: cartTotal,
              }),
            });

            const verifyPayload = await verifyRes.json().catch(() => ({}));
            if (
              !verifyRes.ok ||
              verifyPayload.success === false ||
              verifyPayload.verified === false
            ) {
              throw new Error(
                verifyPayload.message || verifyPayload.error || 'Payment verification failed.'
              );
            }

            onPurchaseSuccess?.(orderedDayIds, cleanEmail);
            setPurchasedDayIdForPreview(orderedDayIds[0] || 'day-1');
            onClearCart();
            setCheckoutDone(true);
          } catch (err) {
            setPaymentError(err?.message || 'Payment verification failed. Please contact support.');
          } finally {
            setIsPaying(false);
          }
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (failureRes) => {
        setIsPaying(false);
        setPaymentError(
          failureRes?.error?.description || 'Payment was declined. Please try again.'
        );
      });
      rzp.open();
    } catch (err) {
      setIsPaying(false);
      setPaymentError(err?.message || 'Unable to start Razorpay checkout. Ensure backend is running on port 5000.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl bg-white border border-[#e5e5e5] rounded-2xl shadow-2xl overflow-hidden my-auto max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-black text-white hover:bg-[#ff6100] flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Day Detail Preview */}
        {modalState.type === 'day' && (
          <div className="overflow-y-auto">
            <div className="relative aspect-video w-full bg-[#111111]">
              <DayCoverVisual
                day={modalState.day}
                className="w-full h-full object-cover object-top block"
              />
              <div className="absolute bottom-3 left-4 flex flex-wrap items-center gap-2">
                <span className="bg-black text-white border-l-4 border-[#ff6100] font-body text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-r">
                  {modalState.day.dayLabel} of 9
                </span>
                <span className="bg-[#ff6100] text-white font-body text-xs font-bold px-3 py-1 rounded">
                  Mentor: {modalState.day.mentor}
                </span>
              </div>
            </div>

            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-3 text-xs font-body text-[#525252]">
                <span className="inline-flex items-center gap-1.5 font-semibold text-black">
                  <UserCheck className="w-4 h-4 text-[#ff6100]" />
                  Mentor: {modalState.day.mentor}
                </span>
                <span>•</span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-[#ff6100]" />
                  {modalState.day.dayLabel} Session
                </span>
                <span>•</span>
                <span className="inline-flex items-center gap-1">
                  <Award className="w-3.5 h-3.5 text-[#ff6100]" />
                  5 Practical Topics
                </span>
              </div>

              <h3 className="font-heading font-bold text-2xl sm:text-3xl text-black mt-3">
                {modalState.day.title}
              </h3>

              <p className="font-body text-sm sm:text-base text-[#525252] mt-3 leading-relaxed">
                {modalState.day.description}
              </p>

              <div className="mt-6 bg-[#f8f8f8] border border-[#e5e5e5] rounded-xl p-5">
                <h4 className="font-heading font-bold text-sm uppercase tracking-wider text-black mb-3">
                  Topics Covered on {modalState.day.dayLabel}
                </h4>
                <ul className="space-y-2.5">
                  {modalState.day.topics.map((topic, idx) => (
                    <li key={topic} className="flex items-start gap-2.5">
                      <span className="w-5 h-5 rounded-full bg-[#ff6100] text-white font-body text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <span className="font-body text-sm text-[#111111]">{topic}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-7 pt-5 border-t border-[#e5e5e5] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <p className="font-body text-xs text-[#525252]">
                    Single-Day Pass • Mentor: {modalState.day.mentor}
                  </p>
                  <p className="font-heading font-bold text-2xl text-black">
                    ₹{modalState.day.price ?? 199}{' '}
                    <span className="font-body text-xs font-semibold text-[#ff6100]">
                      ({modalState.day.dayLabel} Access)
                    </span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={() => onSelectDayForCart(modalState.day)}
                    className="flex-1 sm:flex-initial font-body text-sm font-bold bg-[#ff6100] hover:bg-[#000000] text-white px-5 py-3 rounded-xl transition-colors cursor-pointer"
                  >
                    Enroll {modalState.day.dayLabel} @ ₹{modalState.day.price ?? 199}
                  </button>
                  <button
                    type="button"
                    onClick={onSelectProgram}
                    className="flex-1 sm:flex-initial font-body text-xs font-semibold bg-white border border-[#e5e5e5] hover:border-[#000000] text-black px-4 py-3 rounded-xl transition-colors cursor-pointer"
                  >
                    Full 9-Day Bundle @ ₹{fullProgramDetails.price}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Cart & Checkout */}
        {modalState.type === 'cart' && (
          <div className="p-6 sm:p-8 overflow-y-auto">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-lg bg-[#ff6100] text-white flex items-center justify-center">
                <ShoppingCart className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-heading font-bold text-2xl text-black">
                  Your Learning Cart
                </h3>
                <p className="font-body text-xs text-[#525252]">
                  {cartItems.length} {cartItems.length === 1 ? 'item' : 'items'} selected
                </p>
              </div>
            </div>

            {checkoutDone ? (
              <div className="bg-[#f8f8f8] border border-[#ff6100] rounded-xl p-6 text-center">
                <CheckCircle2 className="w-10 h-10 text-[#ff6100] mx-auto mb-3" />
                <h4 className="font-heading font-bold text-xl text-black">
                  Payment Verified &amp; Enrolled!
                </h4>
                <p className="font-body text-sm text-[#525252] mt-2 max-w-md mx-auto">
                  Thank you for choosing Zinmatt Courses. Your access is unlocked—you can now start
                  your course preview right away.
                </p>
                <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                  {purchasedDayIdForPreview && (
                    <button
                      type="button"
                      onClick={() => {
                        const targetDay =
                          programDays.find((d) => d.id === purchasedDayIdForPreview) ||
                          programDays[0];
                        onClose();
                        onOpenPreview?.(targetDay);
                      }}
                      className="font-body text-sm font-bold bg-[#ff6100] hover:bg-[#000000] text-[#ffffff] px-6 py-2.5 rounded-lg transition-colors cursor-pointer"
                    >
                      Start Course Preview →
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onClose}
                    className="font-body text-sm font-semibold border border-[#000000] text-[#000000] hover:bg-[#000000] hover:text-[#ffffff] px-5 py-2.5 rounded-lg transition-colors cursor-pointer"
                  >
                    Back to Program
                  </button>
                </div>
              </div>
            ) : cartItems.length === 0 ? (
              <div className="bg-[#f8f8f8] border border-[#e5e5e5] rounded-xl p-8 text-center">
                <p className="font-body text-sm text-[#525252]">
                  Your cart is currently empty. Join the complete 9-Day Practical Growth Program to
                  unlock all 9 sessions, mentor guidance, and awards eligibility.
                </p>
                <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={onClose}
                    className="font-body text-sm font-semibold border border-black text-black px-4 py-2 rounded-lg cursor-pointer"
                  >
                    Browse 9-Day Schedule
                  </button>
                  <button
                    type="button"
                    onClick={onSelectProgram}
                    className="font-body text-sm font-bold bg-[#ff6100] text-white px-4 py-2 rounded-lg cursor-pointer"
                  >
                    Join 9-Day Bundle @ ₹{fullProgramDetails.price}
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                  {cartItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-4 bg-[#f8f8f8] border border-[#e5e5e5] rounded-xl p-3.5"
                    >
                      <div className="min-w-0">
                        <p className="font-heading font-bold text-sm text-black truncate">
                          {item.title}
                        </p>
                        <p className="font-body text-xs text-[#525252] mt-0.5">{item.mode}</p>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="font-body text-sm font-bold text-black">
                          ₹{item.price.toLocaleString('en-IN')}
                        </span>
                        <button
                          type="button"
                          onClick={() => onRemoveFromCart(item.id)}
                          aria-label={`Remove ${item.title}`}
                          className="p-1.5 text-[#525252] hover:text-[#ff6100] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <form
                  onSubmit={handleRazorpayCheckout}
                  className="mt-6 pt-5 border-t border-[#e5e5e5] space-y-3"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-body text-sm font-semibold text-[#525252]">
                      Total Payable
                    </span>
                    <span className="font-heading font-bold text-2xl text-[#ff6100]">
                      ₹{cartTotal.toLocaleString('en-IN')}
                    </span>
                  </div>

                  {paymentError && (
                    <div
                      role="alert"
                      className="font-body text-xs sm:text-sm font-medium text-[#000000] bg-[#f8f8f8] border border-[#ff6100] rounded-lg px-3.5 py-2.5"
                    >
                      {paymentError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Full Name"
                      className="font-body text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3.5 py-2.5 text-black placeholder-[#525252] focus:outline-none focus:border-[#ff6100]"
                    />
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="WhatsApp / Mobile Number"
                      className="font-body text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3.5 py-2.5 text-black placeholder-[#525252] focus:outline-none focus:border-[#ff6100]"
                    />
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email Address (for program access & certificate)"
                    className="w-full font-body text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3.5 py-2.5 text-black placeholder-[#525252] focus:outline-none focus:border-[#ff6100]"
                  />

                  <button
                    type="submit"
                    disabled={isPaying}
                    className="w-full font-body font-bold text-sm sm:text-base bg-[#ff6100] hover:bg-[#000000] disabled:opacity-60 text-[#ffffff] py-3 rounded-xl transition-colors cursor-pointer inline-flex items-center justify-center gap-2.5"
                  >
                    {/* Razorpay Bolt Mark */}
                    <svg
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                      className="w-4 h-4 fill-current shrink-0"
                    >
                      <path d="M14.5 2L5 13h6l-1.5 9L19 11h-6l1.5-9z" />
                    </svg>
                    <span>
                      {isPaying
                        ? 'Opening Razorpay...'
                        : `Pay with Razorpay • ₹${cartTotal.toLocaleString('en-IN')}`}
                    </span>
                  </button>

                  {/* PhonePe & Razorpay Payment Badges */}
                  <div className="pt-1 flex flex-wrap items-center justify-between gap-2 text-[11px] font-body text-[#525252]">
                    <span>UPI / PhonePe, Cards &amp; NetBanking supported</span>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 bg-[#f8f8f8] border border-[#e5e5e5] px-2.5 py-1 rounded-md font-bold text-[#000000]">
                        <span className="w-4 h-4 rounded-full bg-[#ff6100] text-[#ffffff] text-[10px] font-extrabold inline-flex items-center justify-center">
                          Pe
                        </span>
                        <span>PhonePe</span>
                      </span>
                      <span className="inline-flex items-center gap-1 bg-[#000000] text-[#ffffff] px-2.5 py-1 rounded-md font-bold">
                        <svg
                          viewBox="0 0 24 24"
                          aria-hidden="true"
                          className="w-3 h-3 fill-[#ff6100] shrink-0"
                        >
                          <path d="M14.5 2L5 13h6l-1.5 9L19 11h-6l1.5-9z" />
                        </svg>
                        <span>Razorpay</span>
                      </span>
                    </div>
                  </div>
                </form>
              </>
            )}
          </div>
        )}

        {/* Student Login */}
        {modalState.type === 'login' && (
          <div className="p-6 sm:p-8">
            <div className="flex items-center gap-3 mb-5">
              <span className="w-10 h-10 rounded-lg bg-[#ff6100] text-white flex items-center justify-center">
                <GraduationCap className="w-5 h-5" />
              </span>
              <div>
                <h3 className="font-heading font-bold text-2xl text-black">
                  Student Portal Login
                </h3>
                <p className="font-body text-xs text-[#525252]">
                  Access your 9-day program sessions &amp; certificates
                </p>
              </div>
            </div>

            {loginDone ? (
              <div className="bg-[#f8f8f8] border border-[#ff6100] rounded-xl p-6 text-center">
                <Check className="w-9 h-9 text-[#ff6100] mx-auto mb-2" />
                <h4 className="font-heading font-bold text-lg text-black">
                  Welcome Back to Zinmatt Courses!
                </h4>
                <p className="font-body text-sm text-[#525252] mt-1">
                  Your learner dashboard session is ready.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-4 font-body text-sm font-bold bg-[#ff6100] text-white px-5 py-2.5 rounded-lg cursor-pointer"
                >
                  Continue Learning
                </button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setLoginDone(true);
                }}
                className="space-y-4"
              >
                <div>
                  <label className="block font-body text-xs font-semibold text-black mb-1.5">
                    Registered Email or Mobile
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="you@example.com"
                    className="w-full font-body text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3.5 py-2.5 text-black placeholder-[#525252] focus:outline-none focus:border-[#ff6100]"
                  />
                </div>
                <div>
                  <label className="block font-body text-xs font-semibold text-black mb-1.5">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="Enter your password"
                    className="w-full font-body text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3.5 py-2.5 text-black placeholder-[#525252] focus:outline-none focus:border-[#ff6100]"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full font-body text-sm font-bold bg-[#ff6100] hover:bg-[#e55700] text-white py-3 rounded-lg transition-colors cursor-pointer"
                >
                  Sign In to Dashboard
                </button>
              </form>
            )}
          </div>
        )}

        {/* Counseling / Connect */}
        {modalState.type === 'counseling' && (
          <div className="p-6 sm:p-8">
            <div className="flex items-center gap-3 mb-5">
              <span className="w-10 h-10 rounded-lg bg-[#ff6100] text-white flex items-center justify-center">
                <PlayCircle className="w-5 h-5" />
              </span>
              <div>
                <h3 className="font-heading font-bold text-2xl text-black">
                  {modalState.title || 'Book Free Career Counseling'}
                </h3>
                <p className="font-body text-xs text-[#525252]">
                  Get personalized guidance on the 9-day curriculum &amp; career roadmap
                </p>
              </div>
            </div>

            {formSubmitted ? (
              <div className="bg-[#f8f8f8] border border-[#ff6100] rounded-xl p-6 text-center">
                <CheckCircle2 className="w-10 h-10 text-[#ff6100] mx-auto mb-2" />
                <h4 className="font-heading font-bold text-lg text-black">
                  Request Received!
                </h4>
                <p className="font-body text-sm text-[#525252] mt-1">
                  A Zinmatt academic counselor will connect with you shortly on WhatsApp/phone.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-4 font-body text-sm font-bold bg-black text-white px-5 py-2.5 rounded-lg cursor-pointer"
                >
                  Done
                </button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setFormSubmitted(true);
                }}
                className="space-y-3.5"
              >
                <input
                  type="text"
                  required
                  placeholder="Your Full Name"
                  className="w-full font-body text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3.5 py-2.5 text-black placeholder-[#525252] focus:outline-none focus:border-[#ff6100]"
                />
                <input
                  type="tel"
                  required
                  placeholder="WhatsApp / Phone Number"
                  className="w-full font-body text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3.5 py-2.5 text-black placeholder-[#525252] focus:outline-none focus:border-[#ff6100]"
                />
                <select
                  defaultValue="freelance"
                  className="w-full font-body text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3.5 py-2.5 text-black focus:outline-none focus:border-[#ff6100]"
                >
                  <option value="digital-product">Goal: Digital Product &amp; Coaching Business</option>
                  <option value="ecommerce">Goal: E-commerce &amp; Marketplace Selling</option>
                  <option value="freelance">Goal: Freelancing &amp; Agency Building</option>
                  <option value="creator">Goal: Digital Creator &amp; AI Workflows</option>
                </select>
                <button
                  type="submit"
                  className="w-full font-body text-sm font-bold bg-[#ff6100] hover:bg-[#e55700] text-white py-3 rounded-lg transition-colors cursor-pointer"
                >
                  Request Free Call Back →
                </button>
              </form>
            )}
          </div>
        )}

        {/* Legal Policies */}
        {modalState.type === 'legal' && (
          <div className="p-6 sm:p-8">
            <h3 className="font-heading font-bold text-2xl text-black">
              {modalState.title}
            </h3>
            <div className="mt-4 space-y-3 font-body text-sm text-[#525252] leading-relaxed">
              {modalState.title === 'Privacy Policy' && (
                <p>
                  Zinmatt Courses respects your privacy. Student registration details (name, email,
                  and phone number) are used strictly for delivering program access, issuing
                  completion certificates, and providing requested mentorship support.
                </p>
              )}
              {modalState.title === 'Terms of Use' && (
                <p>
                  Enrollments grant single-learner access to all 9 days of program training,
                  frameworks, and updates for personal and commercial client execution.
                  Redistribution or reselling of recorded sessions is prohibited.
                </p>
              )}
              {modalState.title === 'Refund Policy' && (
                <p>
                  The 9-Day Practical Growth Program includes transparent day-by-day topic previews
                  prior to checkout. For duplicate transactions or access issues, reach out to our
                  support team within 7 days for prompt resolution.
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 font-body text-sm font-bold bg-black hover:bg-[#ff6100] text-white px-5 py-2.5 rounded-lg transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function Home({
  filteredDays,
  totalDaysCount,
  searchQuery,
  onClearSearch,
  isProgramInCart,
  purchasedDayIds = [],
  onOpenModal,
  onSelectProgram,
  onSelectDayForCart,
  onViewDayDetails,
  onOpenPreview,
  onScrollToSection,
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [openFaqIndex, setOpenFaqIndex] = useState(null);
  const [isReviewsPaused, setIsReviewsPaused] = useState(false);
  const selectedDay = programDays[activeIndex] || programDays[0];
  const reviewsTrackRef = useRef(null);
  const manualScrollUntilRef = useRef(0);

  const handleToggleFaq = (index) => {
    setOpenFaqIndex((prev) => (prev === index ? null : index));
  };

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let subPixelAcc = 0;

    const tick = (now) => {
      const dtMs = Math.min(48, now - lastTime);
      lastTime = now;

      const track = reviewsTrackRef.current;
      if (track && !isReviewsPaused && now > manualScrollUntilRef.current) {
        const halfWidth = track.scrollWidth / 2;
        if (halfWidth > 0) {
          subPixelAcc += (dtMs * 38) / 1000;
          if (subPixelAcc >= 1) {
            const stepPx = Math.floor(subPixelAcc);
            subPixelAcc -= stepPx;
            track.scrollLeft += stepPx;
            if (track.scrollLeft >= halfWidth) {
              track.scrollLeft -= halfWidth;
            }
          }
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isReviewsPaused]);

  const handleScrollReviews = (direction) => {
    const track = reviewsTrackRef.current;
    if (!track) return;

    const halfWidth = track.scrollWidth / 2;
    if (halfWidth <= 0) return;

    manualScrollUntilRef.current = performance.now() + 600;
    const cardStep = 365;

    if (direction < 0 && track.scrollLeft < cardStep) {
      track.scrollLeft += halfWidth;
    } else if (direction > 0 && track.scrollLeft >= halfWidth) {
      track.scrollLeft -= halfWidth;
    }

    track.scrollBy({ left: direction * cardStep, behavior: 'smooth' });
  };

  return (
    <main className="flex-1">
      {/* 1. HERO SECTION (#hero) */}
      <section
        id="hero"
        className="relative overflow-hidden bg-black text-white py-20 sm:py-24 lg:py-28"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              'radial-gradient(circle at 50% 0%, rgba(255, 97, 0, 0.22) 0%, rgba(17, 17, 17, 0.4) 45%, rgba(0, 0, 0, 1) 80%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'linear-gradient(to right, #222222 1px, transparent 1px), linear-gradient(to bottom, #222222 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />

        <div className="relative w-full max-w-none px-3 sm:px-6 lg:px-10 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#111111] border border-[#ff6100] mb-7">
            <Sparkles className="w-3.5 h-3.5 text-[#ff6100]" />
            <span className="font-body text-xs sm:text-sm font-medium text-white tracking-wide">
              Practical &amp; Industry-Ready 9-Day Program
            </span>
          </div>

          <h1 className="font-heading font-bold text-4xl sm:text-5xl lg:text-6xl text-white tracking-tight leading-[1.12] max-w-4xl mx-auto">
            Fueling Skills, Igniting <span className="text-[#ff6100]">Careers</span>
          </h1>

          <p className="font-body text-base sm:text-lg text-[#e5e5e5] max-w-2xl mx-auto mt-6 leading-relaxed">
            Master digital product selling, e-commerce, marketplaces, content creation, AI,
            freelancing, and online coaching across 9 mentor-led practical days.
          </p>

          <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => onScrollToSection('courses')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 font-body font-semibold text-sm sm:text-base bg-[#ff6100] hover:bg-[#e55700] text-white px-7 py-3.5 rounded-lg transition-colors cursor-pointer"
            >
              <span>Start Learning →</span>
            </button>

            <button
              type="button"
              onClick={() => onScrollToSection('bundle')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 font-body font-semibold text-sm sm:text-base bg-black hover:bg-[#111111] text-white border border-white hover:border-[#ff6100] hover:text-[#ff6100] px-7 py-3.5 rounded-lg transition-colors cursor-pointer"
            >
              <span>Explore 9-Day Program</span>
            </button>
          </div>

          <div className="mt-14 pt-8 border-t border-[#111111] max-w-3xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-6">
            <div className="flex items-center justify-center gap-2.5">
              <BookOpen className="w-4 h-4 text-[#ff6100] shrink-0" />
              <span className="font-body text-sm font-medium text-[#e5e5e5]">
                <strong className="text-white font-semibold">9 Days</strong> Practical Curriculum
              </span>
            </div>
            <div className="flex items-center justify-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#ff6100] shrink-0" />
              <span className="font-body text-sm font-medium text-[#e5e5e5]">
                <strong className="text-white font-semibold">100%</strong> Mentor-Led Execution
              </span>
            </div>
            <div className="flex items-center justify-center gap-2.5">
              <Users className="w-4 h-4 text-[#ff6100] shrink-0" />
              <span className="font-body text-sm font-medium text-[#e5e5e5]">
                <strong className="text-white font-semibold">5000+</strong> Students Trained
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. INTERACTIVE 9-DAY PROGRAM SHOWCASE (#bundle) */}
      <ProgramShowcaseSection
        activeIndex={activeIndex}
        setActiveIndex={setActiveIndex}
        isProgramInCart={isProgramInCart}
        onSelectProgram={onSelectProgram}
        onViewDayDetails={onViewDayDetails}
      />

      {/* 3. 9-DAY PROGRAM CURRICULUM GRID (#courses) */}
      <section id="courses" className="bg-white border-b border-[#e5e5e5]">
        <div className="max-w-[1060px] mx-auto px-4 sm:px-8 pt-2 sm:pt-3 md:pt-4 pb-10 sm:pb-12">
          <div className="text-center max-w-2xl mx-auto mb-5">
            <h2 className="font-heading font-bold text-3xl sm:text-4xl text-black tracking-tight">
              9-Day Program <span className="text-[#ff6100]">Schedule</span>
            </h2>
            <p className="font-body text-sm sm:text-base text-[#525252] mt-2 leading-relaxed">
              Every day is led by industry practitioners—taking you step-by-step from digital
              products, e-commerce, and creators to AI, freelancing, and awards.
            </p>
          </div>

          {searchQuery.trim() !== '' && (
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 bg-[#f8f8f8] border border-[#e5e5e5] rounded-xl px-4 py-3">
              <p className="font-body text-sm text-[#111111]">
                Showing{' '}
                <strong className="text-[#ff6100] font-bold">{filteredDays.length}</strong> of{' '}
                {totalDaysCount} days matching &ldquo;
                <span className="font-semibold text-black">{searchQuery}</span>&rdquo;
              </p>
              <button
                type="button"
                onClick={onClearSearch}
                className="font-body text-xs font-semibold text-white bg-black hover:bg-[#ff6100] px-3.5 py-1.5 rounded-lg transition-colors cursor-pointer"
              >
                Clear Filter
              </button>
            </div>
          )}

          {filteredDays.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredDays.map((day) => {
                const isSelectedInArc = day.id === selectedDay.id;
                const dayPayload = { ...day, price: 199 };
                return (
                  <article
                    key={day.id}
                    className={`rounded-2xl overflow-hidden bg-[#ffffff] border flex flex-col justify-between ${
                      isSelectedInArc ? 'border-[#ff6100]' : 'border-[#e5e5e5]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        onViewDayDetails?.(dayPayload);
                      }}
                      className="relative block w-full aspect-[1339/1150] overflow-hidden rounded-t-2xl rounded-b-none bg-[#000000] text-left cursor-pointer focus:outline-none p-0 m-0 border-0 shrink-0"
                      aria-label={`View details for ${day.title}`}
                    >
                      <DayCoverVisual
                        day={day}
                        className="w-full h-full object-cover object-top scale-[1.018] origin-top block"
                      />
                    </button>

                    <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 font-body text-xs font-medium text-[#525252] truncate">
                            <UserCheck className="w-3.5 h-3.5 text-[#ff6100] shrink-0" />
                            <span className="truncate">
                              Mentor: <strong className="text-[#000000]">{day.mentor}</strong>
                            </span>
                          </span>
                          <span className="font-body text-sm font-extrabold text-[#ff6100] shrink-0">
                            ₹199
                          </span>
                        </div>

                        <h3 className="font-heading font-bold text-base sm:text-[17px] text-[#000000] leading-snug mt-1">
                          <a
                            href={`/courses/${day.id}`}
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              onViewDayDetails?.(dayPayload);
                            }}
                            className="text-left text-[#000000] cursor-pointer"
                          >
                            {day.title}
                          </a>
                        </h3>

                        <ul className="mt-1.5 pt-1.5 border-t border-[#e5e5e5] space-y-1">
                          {day.topics.map((topic) => (
                            <li key={topic} className="flex items-start gap-2">
                              <span className="mt-0.5 w-3.5 h-3.5 rounded-full bg-[#ff6100]/10 text-[#ff6100] flex items-center justify-center shrink-0">
                                <Check className="w-2.5 h-2.5 stroke-[2.75]" />
                              </span>
                              <span className="font-body text-[13px] text-[#111111] leading-snug">
                                {topic}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="mt-2 pt-2 border-t border-[#e5e5e5] flex items-center justify-between gap-3">
                        <a
                          href={`/courses/${day.id}`}
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            onViewDayDetails?.(dayPayload);
                          }}
                          className="font-body text-xs font-semibold text-[#525252] hover:text-[#ff6100] transition-colors cursor-pointer"
                        >
                          View Details
                        </a>

                        {purchasedDayIds.includes(day.id) ? (
                          <button
                            type="button"
                            onClick={() => {
                              setActiveIndex(day.dayNumber - 1);
                              onOpenPreview?.(dayPayload);
                            }}
                            className="font-body text-xs font-semibold bg-[#000000] hover:bg-[#ff6100] text-[#ffffff] px-4 py-2 rounded-lg transition-colors cursor-pointer shrink-0 inline-flex items-center gap-1.5"
                          >
                            <PlayCircle className="w-3.5 h-3.5" />
                            <span>Preview</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setActiveIndex(day.dayNumber - 1);
                              onSelectDayForCart(dayPayload);
                            }}
                            className="font-body text-xs font-semibold bg-[#ff6100] hover:bg-[#000000] text-[#ffffff] px-4 py-2 rounded-lg transition-colors cursor-pointer shrink-0"
                          >
                            Enroll @ ₹199
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="bg-[#f8f8f8] border border-[#e5e5e5] rounded-2xl p-10 text-center max-w-lg mx-auto">
              <div className="w-12 h-12 rounded-full bg-[#ff6100]/10 text-[#ff6100] flex items-center justify-center mx-auto mb-4">
                <SearchX className="w-6 h-6" />
              </div>
              <h3 className="font-heading font-bold text-xl text-black">
                No matching program days found
              </h3>
              <p className="font-body text-sm text-[#525252] mt-2">
                Try searching for a day number, mentor name (e.g. Saurav, Manish, Sanjogita), or
                topic (AI, E-commerce, Amazon, Freelancing, Coaching).
              </p>
              <button
                type="button"
                onClick={onClearSearch}
                className="mt-5 font-body text-sm font-semibold bg-[#ff6100] hover:bg-[#e55700] text-white px-5 py-2.5 rounded-lg transition-colors cursor-pointer"
              >
                Show All {totalDaysCount} Days
              </button>
            </div>
          )}
        </div>
      </section>

      {/* 4. OPEN MENTOR & 9-DAY PROGRAM OVERVIEW SECTION (#about) */}
      <section
        id="about"
        className="relative overflow-hidden w-full bg-[#000000] text-[#ffffff] border-y border-[#2e2e2e] pt-12 sm:pt-16 pb-12 lg:pb-0"
      >
        {/* Warm #ff6100 Ambient Radial Glow + Subtle Grid Texture */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              'radial-gradient(circle at 24% 48%, rgba(255, 97, 0, 0.28) 0%, rgba(20, 20, 20, 0.55) 38%, rgba(0, 0, 0, 1) 76%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'linear-gradient(to right, #222222 1px, transparent 1px), linear-gradient(to bottom, #222222 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />

        <div className="relative w-full max-w-[1680px] mx-auto px-4 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
          {/* Left Column: Open Grounded Mentor Portrait Cutout (No Bordered Card Box) */}
          <div className="lg:col-span-5 flex items-end justify-center relative">
            <div className="relative w-full max-w-sm sm:max-w-md flex items-end justify-center">
              <img
                src="/images/mentor-portrait.png"
                alt="Manish Rawat — Lead Mentor at Zinmatt Courses"
                className="w-full max-w-sm sm:max-w-md object-contain object-bottom block select-none"
              />
              <div className="absolute bottom-5 left-2 sm:left-4 bg-[#111111]/95 text-[#ffffff] border border-[#2e2e2e] border-l-4 border-l-[#ff6100] px-3.5 py-2 rounded-r-lg shadow-md">
                <p className="font-heading font-bold text-xs sm:text-sm text-[#ffffff] leading-tight">
                  Manish Rawat
                </p>
                <p className="font-body text-[11px] font-medium text-[#e5e5e5] mt-0.5">
                  Lead Mentor • Zinmatt Courses
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Structured Copy About Zinmatt Courses & 9-Day Program */}
          <div className="lg:col-span-7 flex flex-col justify-center space-y-5 lg:pb-16">
            <div className="inline-flex items-center gap-2 self-start bg-[#141414] border border-[#ff6100]/40 text-[#ff6100] font-body text-xs font-bold uppercase tracking-wider px-3.5 py-1.5 rounded-full">
              <span className="w-2 h-2 rounded-full bg-[#ff6100]" />
              <span>Zinmatt Courses &bull; Practical Business &amp; Career Training</span>
            </div>

            <h2 className="font-heading font-bold text-3xl sm:text-4xl lg:text-[42px] leading-tight text-[#ffffff] tracking-tight">
              Practical Courses &amp; 9-Day Roadmap Built for{' '}
              <span className="text-[#ff6100]">Real Income</span>
            </h2>

            <div className="space-y-3 font-body text-sm sm:text-base text-[#e5e5e5] leading-relaxed max-w-2xl">
              <p>
                Stop spending months on theory-heavy lectures. Across Zinmatt&apos;s structured
                9-Day Business &amp; Career Program, industry practitioners walk you step-by-step
                through digital product selling, e-commerce, Amazon &amp; Flipkart marketplaces,
                creator monetization, practical AI workflows, client freelancing, and online coaching.
              </p>
              <p className="text-[#d4d4d4]">
                Built for students, graduates, creators, and aspiring founders across India—learn at
                your pace by joining individual mentor sessions day-by-day at{' '}
                <strong className="text-[#ffffff]">₹199</strong>, or unlock all 9 days together inside
                the complete program bundle for just{' '}
                <strong className="text-[#ff6100]">₹999</strong>.
              </p>
            </div>

            {/* Key Highlights Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 font-body">
              <div className="bg-[#111111] border border-[#2e2e2e] rounded-xl px-4 py-3">
                <p className="text-xs font-bold uppercase tracking-wider text-[#ff6100]">
                  9 Practical Days
                </p>
                <p className="text-sm font-semibold text-[#ffffff] mt-1">
                  ₹199 Per Day Access
                </p>
              </div>

              <div className="bg-[#111111] border border-[#2e2e2e] rounded-xl px-4 py-3">
                <p className="text-xs font-bold uppercase tracking-wider text-[#ff6100]">
                  Best Value Pass
                </p>
                <p className="text-sm font-semibold text-[#ffffff] mt-1">
                  Complete 9-Day Bundle @ ₹999
                </p>
              </div>

              <div className="bg-[#111111] border border-[#2e2e2e] rounded-xl px-4 py-3">
                <p className="text-xs font-bold uppercase tracking-wider text-[#ff6100]">
                  Execution First
                </p>
                <p className="text-sm font-semibold text-[#ffffff] mt-1">
                  Hands-On Mentors &amp; Modules
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onScrollToSection('courses')}
                className="bg-[#ff6100] hover:bg-[#ffffff] hover:text-[#000000] text-[#ffffff] font-body font-semibold px-6 py-3 rounded-xl transition-colors cursor-pointer"
              >
                Explore 9-Day Program
              </button>

              <button
                type="button"
                onClick={onSelectProgram}
                className="bg-[#111111] border border-[#ffffff]/30 hover:border-[#ff6100] text-[#ffffff] font-body font-semibold px-6 py-3 rounded-xl transition-colors cursor-pointer"
              >
                {isProgramInCart
                  ? `Buy Full Bundle • ₹${fullProgramDetails.price} (In Cart →)`
                  : `Buy Full Bundle • ₹${fullProgramDetails.price}`}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 5. WHY STUDY DIGITAL MARKETING? (#why-digital-marketing) */}
      <section id="why-digital-marketing" className="bg-white pt-14 pb-10 sm:pt-16 sm:pb-12">
        <div className="w-full max-w-none px-3 sm:px-6 lg:px-10">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="font-heading font-bold text-3xl sm:text-4xl text-black tracking-tight">
              Why Study Digital Marketing?
            </h2>
            <p className="font-body text-sm sm:text-base text-[#525252] mt-3 leading-relaxed">
              Build future-proof, high-leverage skills trusted by startups, agencies, and online
              businesses.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {whyStudyCards.map((card) => {
              const IconComponent = whyStudyIconMap[card.iconName] || Sparkles;
              return (
                <div
                  key={card.id}
                  className="bg-white border border-[#e5e5e5] hover:border-[#ff6100] rounded-xl p-6 transition-colors"
                >
                  <div className="w-11 h-11 rounded-lg bg-[#ff6100]/10 border border-[#ff6100]/25 text-[#ff6100] flex items-center justify-center mb-5">
                    <IconComponent className="w-5 h-5" />
                  </div>
                  <h3 className="font-heading font-bold text-lg text-black leading-snug">
                    {card.title}
                  </h3>
                  <p className="font-body text-sm text-[#525252] mt-2.5 leading-relaxed">
                    {card.description}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-12 bg-[#f8f8f8] border border-[#e5e5e5] rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
            <div className="flex items-start sm:items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-[#ff6100] text-white flex items-center justify-center shrink-0">
                <Compass className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-heading font-bold text-lg sm:text-xl text-black">
                  Not sure which career track fits your goals?
                </h3>
                <p className="font-body text-sm text-[#525252] mt-1">
                  Speak with a Zinmatt academic advisor to map your 9-day learning plan for jobs,
                  freelancing, or starting an online business.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                onOpenModal({
                  type: 'counseling',
                  title: 'Get Free Career Counseling',
                })
              }
              className="w-full md:w-auto font-body text-sm font-semibold bg-black hover:bg-[#ff6100] text-white px-6 py-3.5 rounded-xl transition-colors cursor-pointer shrink-0"
            >
              Get Free Counseling →
            </button>
          </div>
        </div>
      </section>

      {/* 6. FREQUENTLY ASKED QUESTIONS SECTION (#faqs) */}
      <section id="faqs" className="bg-[#ffffff] border-t border-[#e5e5e5]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <h2 className="font-heading font-bold text-3xl sm:text-4xl text-[#000000] text-center mb-8 sm:mb-10 tracking-tight">
            Frequently Asked Questions <span className="text-[#ff6100]">(FAQs)</span>
          </h2>

          <div className="space-y-3.5">
            {programFaqs.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={faq.id}
                  className={`rounded-xl border bg-[#ffffff] transition-colors duration-200 overflow-hidden ${
                    isOpen ? 'border-[#ff6100]' : 'border-[#e5e5e5]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleToggleFaq(idx)}
                    aria-expanded={isOpen}
                    aria-controls={`${faq.id}-answer`}
                    className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer"
                  >
                    <h3 className="font-heading font-bold text-base sm:text-lg text-[#000000] leading-snug">
                      {faq.question}
                    </h3>
                    <span
                      aria-hidden="true"
                      className={`w-7 h-7 rounded-full border font-body text-base font-bold flex items-center justify-center shrink-0 transition-colors duration-200 ${
                        isOpen
                          ? 'border-[#ff6100] bg-[#ff6100] text-[#ffffff]'
                          : 'border-[#e5e5e5] bg-[#ffffff] text-[#000000]'
                      }`}
                    >
                      {isOpen ? '−' : '+'}
                    </span>
                  </button>

                  <div
                    id={`${faq.id}-answer`}
                    className={`grid transition-all duration-300 ease-out ${
                      isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="px-5 pb-4 pt-1 border-t border-[#f0f0f0]">
                        <p className="font-body text-sm sm:text-[15px] text-[#525252] leading-relaxed pt-2">
                          {faq.answer}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. GOOGLE REVIEWS CAROUSEL SECTION (#google-reviews) */}
      <section
        id="google-reviews"
        className="bg-[#ffffff] border-t border-[#e5e5e5] py-10 sm:py-12"
      >
        <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-8 lg:px-12">
          {/* Header Row */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="w-7 h-7 rounded-full bg-[#000000] border-2 border-[#ff6100] text-[#ffffff] font-heading font-bold text-sm flex items-center justify-center shrink-0"
              >
                G
              </span>
              <span className="hidden sm:inline-block w-6 h-[2px] bg-[#ff6100]" />
              <h2 className="font-heading font-bold text-sm sm:text-base tracking-wider uppercase text-[#000000]">
                GOOGLE REVIEWS
              </h2>
              <span className="hidden sm:inline-block w-6 h-[2px] bg-[#ff6100]" />
            </div>

            <div className="flex items-center gap-2 font-body">
              <span className="font-bold text-base sm:text-lg text-[#000000]">4.7</span>
              <div className="flex items-center gap-0.5" aria-label="4.7 out of 5 stars">
                {[0, 1, 2, 3, 4].map((starIdx) => (
                  <Star
                    key={`summary-star-${starIdx}`}
                    className="w-4 h-4 text-[#ff6100] fill-[#ff6100]"
                  />
                ))}
              </div>
              <span className="text-xs sm:text-sm text-[#525252]">(2400+ Reviews)</span>
            </div>
          </div>

          {/* Horizontal Review Cards Strip + Circular Navigation Arrows (Continuous Seamless Loop) */}
          <div
            className="relative sm:px-6"
            onMouseEnter={() => setIsReviewsPaused(true)}
            onMouseLeave={() => setIsReviewsPaused(false)}
            onFocusCapture={() => setIsReviewsPaused(true)}
            onBlurCapture={() => setIsReviewsPaused(false)}
          >
            <button
              type="button"
              onClick={() => handleScrollReviews(-1)}
              aria-label="Previous Google reviews"
              className="hidden sm:flex absolute left-0 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-[#ffffff] border border-[#e5e5e5] hover:border-[#000000] text-[#000000] shadow-md items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div
              ref={reviewsTrackRef}
              className="flex gap-4 sm:gap-5 overflow-x-auto py-1.5 px-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
            >
              {[0, 1].map((loopIdx) =>
                googleReviews.map((review) => (
                  <article
                    key={`${review.id}-loop-${loopIdx}`}
                    aria-hidden={loopIdx === 1}
                    className="shrink-0 w-[295px] sm:w-[325px] lg:w-[345px] min-h-[175px] bg-[#ffffff] border border-[#e5e5e5] rounded-xl p-4 sm:p-5 flex flex-col justify-between shadow-xs"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <ReviewAvatar review={review} />
                          <div className="min-w-0">
                            <p className="font-body text-sm font-bold text-[#000000] truncate">
                              {review.name}
                            </p>
                            <p className="font-body text-[11px] text-[#525252] truncate">
                              {review.meta}
                            </p>
                          </div>
                        </div>
                        <MoreVertical className="w-4 h-4 text-[#525252] shrink-0 mt-0.5" />
                      </div>

                      <div className="mt-2.5 flex items-center gap-2 font-body">
                        <div className="flex items-center gap-0.5" aria-label="5 out of 5 stars">
                          {[0, 1, 2, 3, 4].map((starIdx) => (
                            <Star
                              key={`${review.id}-loop-${loopIdx}-star-${starIdx}`}
                              className="w-3.5 h-3.5 text-[#ff6100] fill-[#ff6100]"
                            />
                          ))}
                        </div>
                        <span className="text-[11px] text-[#525252]">{review.time}</span>
                      </div>

                      <p className="mt-2.5 font-body text-[13px] sm:text-sm text-[#111111] leading-relaxed">
                        {review.text}
                      </p>
                    </div>
                  </article>
                ))
              )}
            </div>

            <button
              type="button"
              onClick={() => handleScrollReviews(1)}
              aria-label="Next Google reviews"
              className="hidden sm:flex absolute right-0 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-[#ffffff] border border-[#e5e5e5] hover:border-[#000000] text-[#000000] shadow-md items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Mobile Arrow Controls */}
          <div className="flex sm:hidden items-center justify-center gap-3 mt-4">
            <button
              type="button"
              onClick={() => handleScrollReviews(-1)}
              aria-label="Previous Google reviews"
              className="w-9 h-9 rounded-full bg-[#ffffff] border border-[#e5e5e5] hover:border-[#000000] text-[#000000] flex items-center justify-center cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => handleScrollReviews(1)}
              aria-label="Next Google reviews"
              className="w-9 h-9 rounded-full bg-[#ffffff] border border-[#e5e5e5] hover:border-[#000000] text-[#000000] flex items-center justify-center cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
