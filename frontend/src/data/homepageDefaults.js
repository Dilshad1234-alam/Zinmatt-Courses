import { googleReviews, whyStudyCards } from './coursesData';

export const WHY_STUDY_ICON_OPTIONS = [
  'TrendingUp',
  'Layers',
  'Globe',
  'Sparkles',
  'Award',
  'Rocket',
  'Briefcase',
  'Compass',
];

export const DEFAULT_PROGRAM_FAQS = [
  {
    id: 'faq-enroll',
    question:
      'How can I enroll in an individual day or the complete 9-Day Business & Career Program?',
    answer:
      'You can join any individual day session (Day 1 to Day 9) at ₹199 per day or unlock the full 9-Day Business & Career Program bundle at ₹4999 directly from the program section, select your option, and complete enrollment seamlessly.',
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
    question:
      'Can I start with a single day at ₹199 and upgrade to the full ₹4999 bundle?',
    answer:
      'Yes. Learners can start with a specific day at ₹199 to explore a topic or choose the complete 9-day bundle at ₹4999 to get structured access across all nine days of the program.',
  },
  {
    id: 'faq-counseling',
    question: 'How can I get guidance if I am unsure which track fits me best?',
    answer:
      'You can click Get Free Counseling right above this section to speak with a Zinmatt advisor and map out your 9-day learning plan for jobs, freelancing, or starting an online business.',
  },
];

export const DEFAULT_HOMEPAGE_CONTENT = {
  hero: {
    imageUrl: '/image/zinmatt-team.png',
    headlinePrefix: 'Fueling Skills, Igniting',
    headlineHighlight: 'Careers',
    subheadline:
      'Master digital product selling, e-commerce, marketplaces, content creation, AI, freelancing, and online coaching across 9 mentor-led practical days.',
    primaryCtaText: 'Start Learning →',
    primaryCtaLink: 'courses',
    secondaryCtaText: 'Explore 9-Day Program',
    secondaryCtaLink: 'bundle',
  },
  leadMentor: {
    mentorName: 'Manish Rawat',
    roleBadge: 'Lead Mentor • Zinmatt Courses',
    photoUrl: '/images/mentor-portrait.png',
    badgeText: 'Zinmatt Courses • Practical Business & Career Training',
    heading: 'Practical Courses & 9-Day Roadmap Built for',
    headingHighlight: 'Real Income',
    description:
      "Stop spending months on theory-heavy lectures. Across Zinmatt's structured 9-Day Business & Career Program, industry practitioners walk you step-by-step through digital product selling, e-commerce, Amazon & Flipkart marketplaces, creator monetization, practical AI workflows, client freelancing, and online coaching.",
    secondaryDescription:
      'Built for students, graduates, creators, and aspiring founders across India—learn at your pace by joining individual mentor sessions day-by-day at ₹199, or unlock all 9 days together inside the complete program bundle for just ₹4999.',
    highlights: [
      { label: '9 Practical Days', value: '₹199 Per Day Access' },
      { label: 'Best Value Pass', value: 'Complete 9-Day Bundle @ ₹4999' },
      { label: 'Execution First', value: 'Hands-On Mentors & Modules' },
    ],
    primaryCtaText: 'Explore 9-Day Program',
    bundleCtaText: 'Buy Full Bundle • ₹4999',
  },
  whyStudy: {
    heading: 'Why Study Digital Marketing?',
    subtitle:
      'Build future-proof, high-leverage skills trusted by startups, agencies, and online businesses.',
    cards: whyStudyCards,
  },
  faqs: {
    heading: 'Frequently Asked Questions',
    headingHighlight: '(FAQs)',
    items: DEFAULT_PROGRAM_FAQS,
  },
  googleReviews: {
    sectionTitle: 'GOOGLE REVIEWS',
    rating: 4.7,
    totalReviewsLabel: '2400+ Reviews',
    reviews: googleReviews.map((r) => ({
      ...r,
      avatarUrl: r.avatarImage || '',
      rating: 5,
    })),
  },
};

const pickText = (value, fallback) => {
  if (typeof value === 'string' && value.trim()) return value.trim();
  return fallback;
};

export const normalizeHomepageContent = (raw) => {
  const src = raw && typeof raw === 'object' ? raw : {};
  const d = DEFAULT_HOMEPAGE_CONTENT;

  const h = src.hero || {};
  const m = src.leadMentor || {};
  const w = src.whyStudy || {};
  const f = src.faqs || {};
  const g = src.googleReviews || {};

  const parsedRating = Number(g.rating);
  const safeRating =
    Number.isFinite(parsedRating) && parsedRating >= 1 && parsedRating <= 5
      ? Math.round(parsedRating * 10) / 10
      : d.googleReviews.rating;

  return {
    hero: {
      imageUrl: pickText(h.imageUrl, d.hero.imageUrl),
      headlinePrefix: pickText(h.headlinePrefix, d.hero.headlinePrefix),
      headlineHighlight:
        typeof h.headlineHighlight === 'string'
          ? h.headlineHighlight.trim()
          : d.hero.headlineHighlight,
      subheadline: pickText(h.subheadline, d.hero.subheadline),
      primaryCtaText: pickText(h.primaryCtaText, d.hero.primaryCtaText),
      primaryCtaLink: pickText(h.primaryCtaLink, d.hero.primaryCtaLink),
      secondaryCtaText: pickText(h.secondaryCtaText, d.hero.secondaryCtaText),
      secondaryCtaLink: pickText(h.secondaryCtaLink, d.hero.secondaryCtaLink),
    },
    leadMentor: {
      mentorName: pickText(m.mentorName, d.leadMentor.mentorName),
      roleBadge: pickText(m.roleBadge, d.leadMentor.roleBadge),
      photoUrl: pickText(m.photoUrl, d.leadMentor.photoUrl),
      badgeText: pickText(m.badgeText, d.leadMentor.badgeText),
      heading: pickText(m.heading, d.leadMentor.heading),
      headingHighlight:
        typeof m.headingHighlight === 'string'
          ? m.headingHighlight.trim()
          : d.leadMentor.headingHighlight,
      description: pickText(m.description, d.leadMentor.description),
      secondaryDescription: pickText(
        m.secondaryDescription,
        d.leadMentor.secondaryDescription
      ),
      highlights: Array.isArray(m.highlights)
        ? m.highlights
        : d.leadMentor.highlights,
      primaryCtaText: pickText(m.primaryCtaText, d.leadMentor.primaryCtaText),
      bundleCtaText: pickText(m.bundleCtaText, d.leadMentor.bundleCtaText),
    },
    whyStudy: {
      heading: pickText(w.heading, d.whyStudy.heading),
      subtitle: pickText(w.subtitle, d.whyStudy.subtitle),
      cards: Array.isArray(w.cards) ? w.cards : d.whyStudy.cards,
    },
    faqs: {
      heading: pickText(f.heading, d.faqs.heading),
      headingHighlight:
        typeof f.headingHighlight === 'string'
          ? f.headingHighlight.trim()
          : d.faqs.headingHighlight,
      items: Array.isArray(f.items) ? f.items : d.faqs.items,
    },
    googleReviews: {
      sectionTitle: pickText(g.sectionTitle, d.googleReviews.sectionTitle),
      rating: safeRating,
      totalReviewsLabel: pickText(
        g.totalReviewsLabel,
        d.googleReviews.totalReviewsLabel
      ),
      reviews: Array.isArray(g.reviews)
        ? g.reviews.map((rev, idx) => ({
            ...rev,
            id: rev.id || `review-${idx}`,
            avatarUrl: rev.avatarUrl || rev.avatarImage || '',
            avatarImage: rev.avatarUrl || rev.avatarImage || '',
            initial: (rev.name || 'S').trim().charAt(0).toUpperCase() || 'S',
            rating:
              Number.isFinite(Number(rev.rating)) && Number(rev.rating) >= 1
                ? Math.min(5, Math.max(1, Math.round(Number(rev.rating))))
                : 5,
          }))
        : d.googleReviews.reviews,
    },
  };
};
