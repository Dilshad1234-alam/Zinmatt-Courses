const Course = require('../models/Course');

const DEFAULT_COURSES = [
  {
    dayNumber: 1,
    slug: 'day-1',
    dayLabel: 'Day 1',
    badgeLabel: 'DAY 1 • DIGITAL PRODUCTS',
    title: 'Day 1: How to Start Digital Product Selling Business',
    shortTitle: 'How to Start Digital Product Selling Business',
    mentor: 'Saurav Kumar',
    price: 199,
    coverImage: '/covers/Day-1.png',
    imageUrl: '/covers/Day-1.png',
    videoUrl: '',
    description:
      'Launch a scalable digital product business from scratch—from validating profitable niches and packaging high-value templates or guides to setting up automated checkout and product delivery.',
    topics: [
      'Niche & product ideas',
      'Digital product creation',
      'Pricing & store setup',
      'Promotion & audience building',
      'Sales & product delivery',
    ],
    previewUrl: '/preview/day-1',
    isActive: true,
  },
  {
    dayNumber: 2,
    slug: 'day-2',
    dayLabel: 'Day 2',
    badgeLabel: 'DAY 2 • E-COMMERCE',
    title: 'Day 2: E-commerce & Quick Commerce',
    shortTitle: 'E-commerce & Quick Commerce',
    mentor: 'Randheer Rawat',
    price: 199,
    coverImage: '/covers/Day-2.png',
    imageUrl: '/covers/Day-2.png',
    videoUrl: '',
    description:
      'Understand modern e-commerce and quick-commerce economics, select winning physical products, configure your storefront, and manage inventory, fulfillment, and repeat profit growth.',
    topics: [
      'E-commerce business models',
      'Product selection & pricing',
      'Online store setup',
      'Inventory & delivery',
      'Sales & profit growth',
    ],
    previewUrl: '/preview/day-2',
    isActive: true,
  },
  {
    dayNumber: 3,
    slug: 'day-3',
    dayLabel: 'Day 3',
    badgeLabel: 'DAY 3 • MARKETPLACES',
    title: 'Day 3: Marketplace Business',
    shortTitle: 'Marketplace Business',
    mentor: 'Chandan Singh',
    price: 199,
    coverImage: '/covers/Day-3.png',
    imageUrl: '/covers/Day-3.png',
    videoUrl: '',
    description:
      'Build a profitable presence on India’s top online marketplaces including Amazon and Flipkart—covering product research, seller onboarding, optimized listings, margin calculation, and order operations.',
    topics: [
      'Amazon & Flipkart selling',
      'Product research',
      'Seller account & listings',
      'Pricing & profit margins',
      'Orders, returns & reviews',
    ],
    previewUrl: '/preview/day-3',
    isActive: true,
  },
  {
    dayNumber: 4,
    slug: 'day-4',
    dayLabel: 'Day 4',
    badgeLabel: 'DAY 4 • DIGITAL CREATOR',
    title: 'Day 4: How to Become a Digital Creator',
    shortTitle: 'How to Become a Digital Creator',
    mentor: 'Nitish Prakash Surya',
    price: 199,
    coverImage: '/covers/Day-4.png',
    imageUrl: '/covers/Day-4.png',
    videoUrl: '',
    description:
      'Turn your expertise or passion into a recognizable personal brand by mastering short-form Reels & Shorts storytelling, Canva visuals, video editing, and sustainable creator monetization.',
    topics: [
      'Niche & content ideas',
      'Personal branding',
      'Reels & Shorts creation',
      'Canva & video editing',
      'Audience growth & monetisation',
    ],
    previewUrl: '/preview/day-4',
    isActive: true,
  },
  {
    dayNumber: 5,
    slug: 'day-5',
    dayLabel: 'Day 5',
    badgeLabel: 'DAY 5 • GMB & SMM',
    title: 'Day 5: Google Business Profile & SMM',
    shortTitle: 'Google Business Profile & SMM',
    mentor: 'Saurav Kumar',
    price: 199,
    coverImage: '/covers/Day-5.png',
    imageUrl: '/covers/Day-5.png',
    videoUrl: '',
    description:
      'Help local and digital businesses rank on Google Maps and capture consistent inbound leads by combining Google Business Profile optimization, review growth, and social media content strategy.',
    topics: [
      'Google Business Profile setup',
      'Google Maps ranking',
      'Reviews & local SEO',
      'Social media content strategy',
      'Lead generation',
    ],
    previewUrl: '/preview/day-5',
    isActive: true,
  },
  {
    dayNumber: 6,
    slug: 'day-6',
    dayLabel: 'Day 6',
    badgeLabel: 'DAY 6 • ARTIFICIAL INTELLIGENCE',
    title: 'Day 6: Artificial Intelligence (AI)',
    shortTitle: 'Artificial Intelligence (AI)',
    mentor: 'Sanjogita Lahiri',
    price: 199,
    coverImage: '/covers/Day-6.png',
    imageUrl: '/covers/Day-6.png',
    videoUrl: '',
    description:
      'Multiply your daily output using practical AI workflows—write sharper prompts, generate marketing copy, images, and videos faster, and automate repetitive business processes.',
    topics: [
      'AI tools & prompt writing',
      'AI content and image creation',
      'AI for video creation',
      'Business productivity',
      'Workflow automation',
    ],
    previewUrl: '/preview/day-6',
    isActive: true,
  },
  {
    dayNumber: 7,
    slug: 'day-7',
    dayLabel: 'Day 7',
    badgeLabel: 'DAY 7 • FREELANCING & AGENCY',
    title: 'Day 7: How to Start Freelancing & Agency',
    shortTitle: 'How to Start Freelancing & Agency',
    mentor: 'Manish Rawat',
    price: 199,
    coverImage: '/covers/Day-7.png',
    imageUrl: '/covers/Day-7.png',
    videoUrl: '',
    description:
      'Package your high-income digital skills into freelance services or an agency retainer model—from building proof-of-work portfolios and finding paying clients to pitching proposals and managing delivery.',
    topics: [
      'Choosing a skill',
      'Portfolio building',
      'Finding clients',
      'Proposals & pricing',
      'Client management',
    ],
    previewUrl: '/preview/day-7',
    isActive: true,
  },
  {
    dayNumber: 8,
    slug: 'day-8',
    dayLabel: 'Day 8',
    badgeLabel: 'DAY 8 • ONLINE COACHING',
    title: 'Day 8: How to Start Online Coaching Business',
    shortTitle: 'How to Start Online Coaching Business',
    mentor: 'Manish Rawat / Nitish Prakash Surya',
    price: 199,
    coverImage: '/covers/Day-8.png',
    imageUrl: '/covers/Day-8.png',
    videoUrl: '',
    description:
      'Transform your knowledge into a structured online coaching program—define a clear niche, strengthen authority, design your curriculum and pricing tiers, and build predictable student lead pipelines.',
    topics: [
      'Choosing your niche',
      'Personal branding',
      'Coaching programme design',
      'Pricing & sales',
      'Lead generation',
    ],
    previewUrl: '/preview/day-8',
    isActive: true,
  },
  {
    dayNumber: 9,
    slug: 'day-9',
    dayLabel: 'Day 9',
    badgeLabel: 'DAY 9 • ACTION PLAN & AWARDS',
    title: 'Day 9: Recap, Business Opportunities & Awards',
    shortTitle: 'Recap, Business Opportunities & Awards',
    mentor: 'Manish Rawat',
    price: 199,
    coverImage: '/covers/Day-9.png',
    imageUrl: '/covers/Day-9.png',
    videoUrl: '',
    description:
      'Consolidate everything learned across all 8 days into an actionable execution roadmap, explore online earning and Zinmatt collaboration paths, and celebrate top cohort performers.',
    topics: [
      'Key learnings recap',
      'Online earning opportunities',
      'Business action plan',
      'Zinmatt collaboration opportunities',
      'Top performers & awards',
    ],
    previewUrl: '/preview/day-9',
    isActive: true,
  },
];

let seedPromise = null;
let didInitialSeedCheck = false;

const ensureDefaultCoursesSeeded = async () => {
  if (didInitialSeedCheck) {
    return;
  }

  const count = await Course.countDocuments();
  if (count > 0) {
    didInitialSeedCheck = true;
    return;
  }

  if (!seedPromise) {
    seedPromise = Promise.all(
      DEFAULT_COURSES.map((course) =>
        Course.updateOne(
          { dayNumber: course.dayNumber },
          { $setOnInsert: course },
          { upsert: true }
        )
      )
    )
      .then(() => {
        didInitialSeedCheck = true;
      })
      .finally(() => {
        seedPromise = null;
      });
  }

  await seedPromise;
};

module.exports = {
  DEFAULT_COURSES,
  ensureDefaultCoursesSeeded,
};
