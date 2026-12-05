import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Clock,
  Globe,
  GraduationCap,
  Layers,
  Laptop,
  PlayCircle,
  Rocket,
  Sparkles,
  Star,
  UserCheck,
  Users,
} from 'lucide-react';
import { fullProgramDetails, googleReviews, programDays } from '../data/coursesData';
import { COURSES_API_BASE } from '../context/AuthContext';
import { ReviewAvatar } from './Home';

function DetailCoverVisual({ day }) {
  const imageSrc = day.imageUrl || day.coverImage || '';
  const [failedSrc, setFailedSrc] = useState(null);
  const failed = !imageSrc || failedSrc === imageSrc;

  if (failed) {
    return (
      <div className="w-full h-full bg-[#000000] text-[#ffffff] p-6 flex flex-col justify-between select-none">
        <div className="flex items-center justify-between gap-2">
          <span className="bg-[#ff6100] text-[#ffffff] font-body text-xs font-bold uppercase px-3 py-1 rounded-full">
            {day.dayLabel}
          </span>
          <span className="font-body text-xs font-semibold text-[#e5e5e5]">
            Mentor: {day.mentor}
          </span>
        </div>
        <p className="font-heading font-bold text-xl text-[#ffffff] leading-snug">
          {day.title}
        </p>
      </div>
    );
  }

  return (
    <img
      src={imageSrc}
      alt={day.title}
      decoding="async"
      onError={() => setFailedSrc(imageSrc)}
      className="w-full h-full object-cover object-top block"
    />
  );
}

const whoShouldTakeList = [
  {
    id: 'students',
    label: 'Students',
    desc: 'Build job-ready practical digital skills early alongside college studies.',
    Icon: GraduationCap,
  },
  {
    id: 'job-seekers',
    label: 'Job & Career Seekers',
    desc: 'Add execution proof and domain clarity to stand out in interviews.',
    Icon: Briefcase,
  },
  {
    id: 'founders',
    label: 'Aspiring Founders',
    desc: 'Launch scalable digital products, online stores, and revenue workflows.',
    Icon: Rocket,
  },
  {
    id: 'creators',
    label: 'Creators & Marketers',
    desc: 'Master modern content, visibility, and growth systems step by step.',
    Icon: Sparkles,
  },
  {
    id: 'freelancers',
    label: 'Freelancers',
    desc: 'Package practical skills into client deliverables and consistent retainers.',
    Icon: Laptop,
  },
  {
    id: 'coaches',
    label: 'Online Coaches',
    desc: 'Structure expertise into repeatable sessions and digital cohorts.',
    Icon: Users,
  },
];

export default function CourseDetail({
  day,
  courses = programDays,
  isProgramInCart,
  hasFullBundle = false,
  purchasedDayIds = [],
  onSelectDayForCart,
  onSelectProgram,
  onNavigate,
  onViewDayDetails,
  onOpenPreview,
}) {
  const activeCourses = courses.length > 0 ? courses : programDays;
  const [liveCourseOverride, setLiveCourseOverride] = useState(null);
  const overrideForDay =
    liveCourseOverride?.slug === day.id ? liveCourseOverride : null;
  const effectiveDay = overrideForDay ? { ...day, ...overrideForDay } : day;
  const isPurchased = hasFullBundle || purchasedDayIds.includes(effectiveDay.id);
  const ownsFullBundle =
    hasFullBundle ||
    (activeCourses.length > 0 &&
      activeCourses.every((item) => purchasedDayIds.includes(item.id)));
  const [reviewsList, setReviewsList] = useState(() => googleReviews.slice(0, 4));
  const [ratingInput, setRatingInput] = useState(5);
  const [reviewerName, setReviewerName] = useState('');
  const [reviewText, setReviewText] = useState('');
  const [submittedNotice, setSubmittedNotice] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    let cancelled = false;

    fetch(`${COURSES_API_BASE}/${day.id}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data?.course) {
          setLiveCourseOverride({
            ...data.course,
            slug: day.id,
            imageUrl: data.course.imageUrl || data.course.coverImage || '',
            coverImage: data.course.imageUrl || data.course.coverImage || '',
          });
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [day.id]);

  const coursePrice = effectiveDay.price ?? 199;
  const dayPayload = { ...effectiveDay, price: coursePrice };

  const sessionIncludes = [
    {
      title: '5 Core Practical Topics',
      desc: 'Structured, jargon-free modules covering the entire workflow.',
      Icon: BookOpen,
    },
    {
      title: 'Live / Practical Breakdown',
      desc: 'Step-by-step mentor demonstration with real-world examples.',
      Icon: PlayCircle,
    },
    {
      title: 'Actionable Execution Steps',
      desc: 'Clear checklists you can implement right after the session.',
      Icon: CheckCircle2,
    },
    {
      title: 'Mentor Guidance',
      desc: `Led directly by domain mentor ${day.mentor}.`,
      Icon: UserCheck,
    },
    {
      title: 'Lifetime Access',
      desc: 'Revisit core session notes and roadmaps whenever needed.',
      Icon: Clock,
    },
    {
      title: 'All-Device Access',
      desc: 'Seamless access across mobile, tablet, and desktop screens.',
      Icon: Globe,
    },
  ];

  const keyOutcomes = [
    {
      lead: 'End-to-End Concept Clarity:',
      detail: `Understand how ${day.shortTitle} works in real Indian market scenarios without theory overload.`,
    },
    {
      lead: 'Step-by-Step Workflow Execution:',
      detail: `Apply all 5 core modules—including ${day.topics.slice(0, 3).join(', ')}—in a repeatable order.`,
    },
    {
      lead: 'Freelance, Job & Business Readiness:',
      detail: 'Turn session skills into portfolio work, client services, or your own scalable digital venture.',
    },
    {
      lead: 'Seamless 9-Day Progression:',
      detail: `Combine ${day.dayLabel} with the full 9-Day Business & Career Program for maximum leverage.`,
    },
  ];

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    const cleanName = reviewerName.trim();
    const cleanText = reviewText.trim();
    if (!cleanName || !cleanText) return;

    const newReview = {
      id: `user-review-${Date.now()}`,
      name: cleanName,
      initial: cleanName.charAt(0).toUpperCase(),
      avatarDark: true,
      meta: 'Verified Learner • 1 review',
      time: 'Just now',
      stars: ratingInput,
      text: cleanText,
    };

    setReviewsList((prev) => [newReview, ...prev]);
    setReviewerName('');
    setReviewText('');
    setRatingInput(5);
    setSubmittedNotice(true);
  };

  return (
    <main className="flex-1 bg-[#ffffff]">
      {/* 1. TOP HERO / SUMMARY BLOCK */}
      <section className="bg-[#ffffff] border-b border-[#e5e5e5] py-8 sm:py-12">
        <div className="w-full max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <button
              type="button"
              onClick={() => onNavigate?.('/courses')}
              className="inline-flex items-center gap-1.5 font-body text-xs sm:text-sm font-semibold text-[#525252] hover:text-[#ff6100] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to 9-Day Program</span>
            </button>

            <span className="bg-[#ff6100] text-[#ffffff] font-body text-xs font-bold uppercase tracking-wider px-3.5 py-1 rounded-full">
              {day.dayLabel} of 9
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
            {/* Left Side: Day Cover Visual */}
            <div className="lg:col-span-6">
              <div className="relative aspect-[4/3] min-h-[340px] sm:min-h-[400px] lg:min-h-[440px] w-full rounded-2xl overflow-hidden bg-[#000000] border border-[#e5e5e5] shadow-lg">
                <DetailCoverVisual day={effectiveDay} />
              </div>
            </div>

            {/* Right Side: Summary, Rating, Instructor, Price & Actions */}
            <div className="lg:col-span-6 space-y-5">
              <div>
                <p className="font-body text-xs font-bold uppercase tracking-wider text-[#ff6100]">
                  {effectiveDay.badgeLabel}
                </p>
                <h1 className="font-heading font-bold text-3xl sm:text-4xl text-[#000000] leading-tight mt-1.5">
                  {effectiveDay.title}
                </h1>
                <p className="font-body text-sm sm:text-base text-[#525252] leading-relaxed mt-3">
                  {effectiveDay.description}
                </p>
              </div>

              {/* Meta Information */}
              <div className="flex flex-wrap items-center gap-3 font-body text-xs sm:text-sm">
                <span className="inline-flex items-center gap-1.5 bg-[#f8f8f8] border border-[#e5e5e5] px-3 py-1.5 rounded-lg font-bold text-[#000000]">
                  <span>4.9</span>
                  <Star className="w-4 h-4 text-[#ff6100] fill-[#ff6100]" />
                  <span className="text-[#525252] font-normal">(Verified Cohort)</span>
                </span>

                <span className="inline-flex items-center gap-1.5 bg-[#f8f8f8] border border-[#e5e5e5] px-3 py-1.5 rounded-lg text-[#525252]">
                  <Globe className="w-4 h-4 text-[#ff6100]" />
                  <span>Bilingual: Hindi + English &bull; Practical Mentor Session</span>
                </span>

                <span className="inline-flex items-center gap-1.5 bg-[#f8f8f8] border border-[#e5e5e5] px-3 py-1.5 rounded-lg text-[#000000] font-semibold">
                  <UserCheck className="w-4 h-4 text-[#ff6100]" />
                  <span>Instructor: {day.mentor}</span>
                </span>
              </div>

              {/* Pricing Box */}
              <div className="border-y border-[#e5e5e5] py-4 flex flex-wrap items-center justify-between gap-4 font-body">
                <div className="flex items-baseline gap-2.5">
                  <span className="text-3xl sm:text-4xl font-extrabold text-[#ff6100]">
                    ₹{coursePrice}
                  </span>
                  <span className="text-xs sm:text-sm font-medium text-[#525252]">
                    for this {day.dayLabel} session
                  </span>
                </div>

                <div className="bg-[#f8f8f8] border border-[#e5e5e5] rounded-xl px-3.5 py-2 text-xs text-[#525252]">
                  Want all 9 days? Get the{' '}
                  <strong className="text-[#000000]">Complete Bundle @ ₹{fullProgramDetails.price}</strong>
                </div>
              </div>

              {/* Primary & Secondary CTAs */}
              <div className="flex flex-wrap items-center gap-3">
                {isPurchased ? (
                  <button
                    type="button"
                    onClick={() => onOpenPreview?.(dayPayload)}
                    className="bg-[#000000] hover:bg-[#ff6100] text-[#ffffff] font-body text-sm sm:text-base font-bold px-7 py-3.5 rounded-xl transition-colors cursor-pointer inline-flex items-center gap-2"
                  >
                    <PlayCircle className="w-4 h-4" />
                    <span>Preview</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onSelectDayForCart(dayPayload)}
                    className="bg-[#ff6100] hover:bg-[#000000] text-[#ffffff] font-body text-sm sm:text-base font-bold px-7 py-3.5 rounded-xl transition-colors cursor-pointer"
                  >
                    Enroll @ ₹{coursePrice}
                  </button>
                )}

                {ownsFullBundle ? (
                  <button
                    type="button"
                    onClick={() => onNavigate?.('/courses')}
                    className="border border-[#000000] text-[#000000] hover:bg-[#000000] hover:text-[#ffffff] font-body text-sm sm:text-base font-semibold px-6 py-3.5 rounded-xl transition-colors cursor-pointer"
                  >
                    All Courses Unlocked
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onSelectProgram}
                    className="border border-[#000000] text-[#000000] hover:bg-[#000000] hover:text-[#ffffff] font-body text-sm sm:text-base font-semibold px-6 py-3.5 rounded-xl transition-colors cursor-pointer"
                  >
                    {isProgramInCart
                      ? `Buy Full Bundle • ₹${fullProgramDetails.price} (In Cart →)`
                      : `Buy Full Bundle • ₹${fullProgramDetails.price}`}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. ABOUT THIS SESSION & "THIS SESSION INCLUDES:" */}
      <section className="bg-[#f8f8f8] border-b border-[#e5e5e5] py-10 sm:py-14">
        <div className="w-full max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <h2 className="font-heading font-bold text-2xl sm:text-3xl text-[#000000] tracking-tight">
              About This <span className="text-[#ff6100]">Session</span>
            </h2>
            <div className="mt-4 space-y-3 font-body text-sm sm:text-base text-[#525252] leading-relaxed">
              <p>
                {day.description} Led by <strong className="text-[#000000]">{day.mentor}</strong>,
                this focused {day.dayLabel} module cuts out vague theory and shows you practical
                frameworks used across real digital businesses in India.
              </p>
              <p>
                By the end of this session, you walk away with clear step-by-step action notes across
                all 5 core topics—ready to apply toward freelance projects, career growth, or
                building your own digital venture.
              </p>
            </div>
          </div>

          <h3 className="font-heading font-bold text-lg sm:text-xl text-[#000000] mt-9 mb-4">
            This Session Includes:
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {sessionIncludes.map((item) => {
              const IconComponent = item.Icon;
              return (
                <div
                  key={item.title}
                  className="bg-[#ffffff] border border-[#e5e5e5] rounded-xl p-4 flex items-start gap-3.5"
                >
                  <span className="w-10 h-10 rounded-lg bg-[#ff6100]/10 border border-[#ff6100]/25 text-[#ff6100] flex items-center justify-center shrink-0">
                    <IconComponent className="w-5 h-5" />
                  </span>
                  <div>
                    <p className="font-heading font-bold text-sm text-[#000000]">{item.title}</p>
                    <p className="font-body text-xs text-[#525252] mt-1 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. KEY OUTCOMES & "WHO MUST TAKE THIS SESSION?" */}
      <section className="bg-[#ffffff] border-b border-[#e5e5e5] py-10 sm:py-14">
        <div className="w-full max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8">
          <h2 className="font-heading font-bold text-2xl sm:text-3xl text-[#000000] tracking-tight">
            Key <span className="text-[#ff6100]">Outcomes</span>
          </h2>
          <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4 font-body">
            {keyOutcomes.map((outcome) => (
              <div
                key={outcome.lead}
                className="flex items-start gap-3 bg-[#f8f8f8] border border-[#e5e5e5] rounded-xl p-4"
              >
                <span className="mt-0.5 w-5 h-5 rounded-full bg-[#ff6100] text-[#ffffff] flex items-center justify-center shrink-0">
                  <Award className="w-3 h-3" />
                </span>
                <p className="text-sm text-[#525252] leading-relaxed">
                  <strong className="text-[#000000]">{outcome.lead}</strong> {outcome.detail}
                </p>
              </div>
            ))}
          </div>

          <h3 className="font-heading font-bold text-xl sm:text-2xl text-[#000000] mt-10 mb-4">
            Who Must Take This <span className="text-[#ff6100]">Session?</span>
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {whoShouldTakeList.map((audience) => {
              const IconComponent = audience.Icon;
              return (
                <div
                  key={audience.id}
                  className="bg-[#f8f8f8] border border-[#e5e5e5] rounded-xl p-4 flex items-start gap-3.5"
                >
                  <span className="w-10 h-10 rounded-lg bg-[#000000] text-[#ff6100] flex items-center justify-center shrink-0">
                    <IconComponent className="w-5 h-5" />
                  </span>
                  <div>
                    <p className="font-heading font-bold text-sm text-[#000000]">{audience.label}</p>
                    <p className="font-body text-xs text-[#525252] mt-1 leading-relaxed">
                      {audience.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. CORE SYLLABUS / WHAT YOU'LL LEARN */}
      <section className="bg-[#f8f8f8] border-b border-[#e5e5e5] py-10 sm:py-14">
        <div className="w-full max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <h2 className="font-heading font-bold text-2xl sm:text-3xl text-[#000000] tracking-tight">
              Core Syllabus: <span className="text-[#ff6100]">What You&apos;ll Learn</span>
            </h2>
            <span className="font-body text-xs font-bold bg-[#ffffff] border border-[#e5e5e5] text-[#000000] px-3 py-1 rounded-full">
              {day.dayLabel} &bull; 5 Core Modules
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {day.topics.map((topic, idx) => (
              <div
                key={topic}
                className="bg-[#ffffff] border border-[#e5e5e5] rounded-xl p-5 flex flex-col justify-between"
              >
                <div>
                  <span className="inline-block font-body text-[11px] font-bold uppercase tracking-wider bg-[#ff6100]/10 text-[#ff6100] px-2.5 py-0.5 rounded-full">
                    Module 0{idx + 1}
                  </span>
                  <h3 className="font-heading font-bold text-base sm:text-lg text-[#000000] mt-2.5 leading-snug">
                    {topic}
                  </h3>
                  <p className="font-body text-xs sm:text-sm text-[#525252] mt-2 leading-relaxed">
                    Practical frameworks, live examples, and execution steps covered in detail on{' '}
                    {day.dayLabel}.
                  </p>
                </div>
              </div>
            ))}

            <div className="bg-[#000000] text-[#ffffff] border border-[#000000] rounded-xl p-5 flex flex-col justify-between">
              <div>
                <span className="inline-flex items-center gap-1.5 font-body text-[11px] font-bold uppercase tracking-wider bg-[#ff6100] text-[#ffffff] px-2.5 py-0.5 rounded-full">
                  <Layers className="w-3 h-3" />
                  Tools &amp; Takeaways
                </span>
                <h3 className="font-heading font-bold text-base sm:text-lg text-[#ffffff] mt-2.5 leading-snug">
                  Execution Blueprint &amp; Next Steps
                </h3>
                <p className="font-body text-xs sm:text-sm text-[#e5e5e5] mt-2 leading-relaxed">
                  Connect {day.dayLabel} concepts with the complete 9-Day Business &amp; Career
                  Program workflow.
                </p>
              </div>
              {isPurchased ? (
                <button
                  type="button"
                  onClick={() => onOpenPreview?.(dayPayload)}
                  className="mt-4 w-full font-body text-xs font-bold bg-[#ff6100] hover:bg-[#ffffff] hover:text-[#000000] text-[#ffffff] py-2.5 rounded-lg transition-colors cursor-pointer"
                >
                  Open {day.dayLabel} Preview
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onSelectDayForCart(dayPayload)}
                  className="mt-4 w-full font-body text-xs font-bold bg-[#ff6100] hover:bg-[#ffffff] hover:text-[#000000] text-[#ffffff] py-2.5 rounded-lg transition-colors cursor-pointer"
                >
                  Enroll in {day.dayLabel} @ ₹199
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 5. REVIEWS AND TESTIMONIALS + ADD A REVIEW */}
      <section className="bg-[#ffffff] border-b border-[#e5e5e5] py-10 sm:py-14">
        <div className="w-full max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8">
          <h2 className="font-heading font-bold text-2xl sm:text-3xl text-[#000000] tracking-tight mb-6">
            Reviews and <span className="text-[#ff6100]">Testimonials</span>
          </h2>

          {/* Rating Summary Card */}
          <div className="bg-[#f8f8f8] border border-[#e5e5e5] rounded-2xl p-6 mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-4">
              <span className="font-heading font-bold text-4xl text-[#000000]">4.7</span>
              <div>
                <div className="flex items-center gap-1" aria-label="4.7 out of 5 stars">
                  {[0, 1, 2, 3, 4].map((starIdx) => (
                    <Star
                      key={`detail-summary-star-${starIdx}`}
                      className="w-4 h-4 text-[#ff6100] fill-[#ff6100]"
                    />
                  ))}
                </div>
                <p className="font-body text-xs sm:text-sm text-[#525252] mt-1">
                  Based on <strong className="text-[#000000]">2400+ reviews</strong> across
                  Zinmatt cohorts
                </p>
              </div>
            </div>

            <span className="font-body text-xs font-bold uppercase tracking-wider bg-[#ffffff] border border-[#e5e5e5] text-[#000000] px-3.5 py-1.5 rounded-full self-start sm:self-center">
              Verified Student Feedback
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Real Review Cards */}
            <div className="lg:col-span-7 space-y-4">
              {reviewsList.map((review) => {
                const starCount = review.stars || 5;
                return (
                  <article
                    key={review.id}
                    className="bg-[#ffffff] border border-[#e5e5e5] rounded-xl p-5"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <ReviewAvatar review={review} />
                        <div className="min-w-0">
                          <p className="font-body text-sm font-bold text-[#000000] truncate">
                            {review.name}
                          </p>
                          <p className="font-body text-xs text-[#525252] truncate">
                            {review.meta}
                          </p>
                        </div>
                      </div>
                      <span className="font-body text-xs text-[#525252] shrink-0">
                        {review.time}
                      </span>
                    </div>

                    <div className="mt-2.5 flex items-center gap-0.5">
                      {[0, 1, 2, 3, 4].map((starIdx) => (
                        <Star
                          key={`${review.id}-star-${starIdx}`}
                          className={`w-3.5 h-3.5 ${
                            starIdx < starCount
                              ? 'text-[#ff6100] fill-[#ff6100]'
                              : 'text-[#e5e5e5]'
                          }`}
                        />
                      ))}
                    </div>

                    <p className="mt-2.5 font-body text-sm text-[#111111] leading-relaxed">
                      {review.text}
                    </p>
                  </article>
                );
              })}
            </div>

            {/* Right: Add a Review Form */}
            <div className="lg:col-span-5 bg-[#f8f8f8] border border-[#e5e5e5] rounded-2xl p-6">
              <h3 className="font-heading font-bold text-lg sm:text-xl text-[#000000]">
                Add a Review
              </h3>
              <p className="font-body text-xs sm:text-sm text-[#525252] mt-1">
                Share your feedback on {day.dayLabel} or Zinmatt mentorship sessions.
              </p>

              <form onSubmit={handleReviewSubmit} className="mt-5 space-y-4 font-body">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#525252] mb-2">
                    Your Rating
                  </label>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((value) => (
                      <button
                        key={`rate-${value}`}
                        type="button"
                        onClick={() => setRatingInput(value)}
                        aria-label={`Rate ${value} out of 5 stars`}
                        className="p-1 cursor-pointer"
                      >
                        <Star
                          className={`w-6 h-6 transition-colors ${
                            value <= ratingInput
                              ? 'text-[#ff6100] fill-[#ff6100]'
                              : 'text-[#e5e5e5]'
                          }`}
                        />
                      </button>
                    ))}
                    <span className="ml-2 text-xs font-bold text-[#000000]">
                      {ratingInput} / 5
                    </span>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="detail-reviewer-name"
                    className="block text-xs font-bold uppercase tracking-wider text-[#525252] mb-1.5"
                  >
                    Name
                  </label>
                  <input
                    id="detail-reviewer-name"
                    type="text"
                    required
                    value={reviewerName}
                    onChange={(e) => {
                      setReviewerName(e.target.value);
                      if (submittedNotice) setSubmittedNotice(false);
                    }}
                    placeholder="Enter your name"
                    className="w-full text-sm bg-[#ffffff] border border-[#e5e5e5] rounded-lg px-3.5 py-2.5 text-[#000000] placeholder-[#525252] focus:outline-none focus:border-[#ff6100]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="detail-review-text"
                    className="block text-xs font-bold uppercase tracking-wider text-[#525252] mb-1.5"
                  >
                    Review
                  </label>
                  <textarea
                    id="detail-review-text"
                    rows={4}
                    required
                    value={reviewText}
                    onChange={(e) => {
                      setReviewText(e.target.value);
                      if (submittedNotice) setSubmittedNotice(false);
                    }}
                    placeholder="Write your experience with the session or mentor..."
                    className="w-full text-sm bg-[#ffffff] border border-[#e5e5e5] rounded-lg px-3.5 py-2.5 text-[#000000] placeholder-[#525252] focus:outline-none focus:border-[#ff6100]"
                  />
                </div>

                {submittedNotice && (
                  <p className="text-xs font-semibold text-[#ff6100]">
                    Thank you! Your review has been added to the list.
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full font-bold text-sm bg-[#ff6100] hover:bg-[#000000] text-[#ffffff] py-3 rounded-xl transition-colors cursor-pointer"
                >
                  Submit Review
                </button>
              </form>
            </div>
          </div>

          {/* Quick Day Switcher */}
          <div className="mt-10 pt-6 border-t border-[#e5e5e5] flex flex-wrap items-center justify-between gap-3">
            <span className="font-body text-xs font-bold uppercase tracking-wider text-[#525252]">
              Browse Other Program Days:
            </span>
            <div className="flex flex-wrap gap-2">
              {activeCourses.map((item) => {
                const isCurrent = item.id === day.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onViewDayDetails?.(item)}
                    className={`font-body text-xs font-semibold px-3 py-1.5 rounded-lg border transition-colors cursor-pointer ${
                      isCurrent
                        ? 'bg-[#ff6100] border-[#ff6100] text-[#ffffff]'
                        : 'bg-[#ffffff] border-[#e5e5e5] text-[#000000] hover:border-[#ff6100]'
                    }`}
                  >
                    {item.dayLabel}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
