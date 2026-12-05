const HomepageContent = require('../models/HomepageContent');

const DEFAULT_HOMEPAGE_CONTENT = {
  key: 'default',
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
    cards: [
      {
        id: 'high-income-careers',
        iconName: 'TrendingUp',
        title: 'High-Income Careers & Salaries',
        description:
          'Every modern brand needs digital marketers. Master in-demand performance, commerce, and content skills to unlock competitive jobs and rapid growth.',
      },
      {
        id: 'practical-portfolio',
        iconName: 'Layers',
        title: '100% Practical & Mentor-Guided',
        description:
          'Learn directly from experienced practitioners across e-commerce, marketplaces, creator growth, AI workflows, freelancing, and online coaching.',
      },
      {
        id: 'freelance-remote',
        iconName: 'Globe',
        title: 'Freelance & Business Flexibility',
        description:
          'Launch digital products, online stores, marketplaces, or client agencies from anywhere in India with structured 9-day execution playbooks.',
      },
      {
        id: 'no-coding-needed',
        iconName: 'Sparkles',
        title: 'No Coding or Prior Experience',
        description:
          'Designed from the ground up for students, graduates, creators, and aspiring founders—progressing step-by-step from Day 1 to Day 9.',
      },
    ],
  },
  faqs: {
    heading: 'Frequently Asked Questions',
    headingHighlight: '(FAQs)',
    items: [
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
    ],
  },
  googleReviews: {
    sectionTitle: 'GOOGLE REVIEWS',
    rating: 4.7,
    totalReviewsLabel: '2400+ Reviews',
    reviews: [
      {
        id: 'review-bishal',
        name: 'BISHAL BAIRAGI',
        avatarDark: false,
        avatarUrl: '/images/reviews/bishal.jpg',
        meta: 'Local Guide • 16 reviews',
        rating: 5,
        time: '10 months ago',
        text: "Joining Zinmatt's Mahakumbh gave me clarity, confidence, and a big mindset shift. Every session pushed me to take practical steps toward my digital career.",
      },
      {
        id: 'review-bharati',
        name: 'Bharati',
        avatarDark: true,
        avatarUrl: '/images/reviews/bharati.jpg',
        meta: '1 review',
        rating: 5,
        time: '10 months ago',
        text: 'Packed with practical tips, real strategies, and motivation. It gave me a clear digital roadmap and strong confidence—thank you to the mentors and Manish Sir.',
      },
      {
        id: 'review-appleinternational',
        name: 'appleinternational dental',
        avatarDark: false,
        avatarUrl: '/images/reviews/dental.jpg',
        meta: '1 review',
        rating: 5,
        time: '10 months ago',
        text: 'Great learning experience at Zinmatt! The teaching quality is top-notch, and I now feel confident handling social media and practical marketing workflows.',
      },
      {
        id: 'review-ravi',
        name: 'Ravi Singh',
        avatarDark: true,
        avatarUrl: '/images/reviews/ravi.jpg',
        meta: 'Local Guide • 33 reviews',
        rating: 5,
        time: '10 months ago',
        text: 'Learned valuable practical skills and gained strong self-belief and motivation during the program. Very helpful and easy to apply.',
      },
      {
        id: 'review-harshit',
        name: 'Dr. Harshit',
        avatarDark: false,
        avatarUrl: '/images/reviews/harshit.jpg',
        meta: '6 reviews',
        rating: 5,
        time: '10 months ago',
        text: 'Informative, practical, and inspiring sessions by Zinmatt. Great foundation to apply digital marketing concepts and start an online earning journey.',
      },
      {
        id: 'review-ananya',
        name: 'Ananya Verma',
        avatarDark: true,
        avatarUrl: '/images/reviews/ananya.jpg',
        meta: '4 reviews',
        rating: 5,
        time: '8 months ago',
        text: 'Step-by-step practical guidance made complex topics simple to follow. Great for beginners looking for real business and career clarity.',
      },
      {
        id: 'review-rohit',
        name: 'Rohit Kumar',
        avatarDark: false,
        avatarUrl: '/images/reviews/rohit.jpg',
        meta: '2 reviews',
        rating: 5,
        time: '7 months ago',
        text: 'Clear structure, hands-on examples, and zero fluff. Helped me plan my freelancing and digital growth roadmap effectively.',
      },
      {
        id: 'review-pooja',
        name: 'Pooja Mishra',
        avatarDark: true,
        avatarUrl: '/images/reviews/pooja.jpg',
        meta: '5 reviews',
        rating: 5,
        time: '6 months ago',
        text: 'Practical frameworks and supportive mentorship throughout. Worth it for anyone building digital, creator, or business skills.',
      },
    ],
  },
};

let seedPromise = null;

const ensureDefaultHomepageSeeded = async () => {
  const existing = await HomepageContent.findOne({ key: 'default' }).lean();
  if (existing) {
    return existing;
  }

  if (!seedPromise) {
    seedPromise = HomepageContent.findOneAndUpdate(
      { key: 'default' },
      { $setOnInsert: DEFAULT_HOMEPAGE_CONTENT },
      { upsert: true, new: true }
    )
      .lean()
      .finally(() => {
        seedPromise = null;
      });
  }

  return seedPromise;
};

module.exports = {
  DEFAULT_HOMEPAGE_CONTENT,
  ensureDefaultHomepageSeeded,
};
