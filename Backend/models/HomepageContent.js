const mongoose = require('mongoose');

const highlightCardSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true, maxlength: 80 },
    value: { type: String, required: true, trim: true, maxlength: 120 },
  },
  { _id: false }
);

const whyStudyCardSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, trim: true },
    iconName: {
      type: String,
      enum: [
        'TrendingUp',
        'Layers',
        'Globe',
        'Sparkles',
        'Award',
        'Rocket',
        'Briefcase',
        'Compass',
      ],
      default: 'Sparkles',
    },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    description: { type: String, required: true, trim: true, maxlength: 600 },
  },
  { _id: false }
);

const faqItemSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, trim: true },
    question: { type: String, required: true, trim: true, maxlength: 300 },
    answer: { type: String, required: true, trim: true, maxlength: 1500 },
  },
  { _id: false }
);

const googleReviewItemSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, trim: true },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    avatarUrl: { type: String, trim: true, default: '' },
    meta: { type: String, trim: true, default: '1 review', maxlength: 120 },
    rating: { type: Number, min: 1, max: 5, default: 5 },
    time: { type: String, trim: true, default: 'Recently', maxlength: 80 },
    text: { type: String, required: true, trim: true, maxlength: 1000 },
    avatarDark: { type: Boolean, default: false },
  },
  { _id: false }
);

const homepageContentSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: 'default',
      unique: true,
      trim: true,
    },
    hero: {
      imageUrl: { type: String, trim: true, default: '/image/zinmatt-team.png' },
      headlinePrefix: {
        type: String,
        trim: true,
        default: 'Fueling Skills, Igniting',
        maxlength: 160,
      },
      headlineHighlight: {
        type: String,
        trim: true,
        default: 'Careers',
        maxlength: 80,
      },
      subheadline: {
        type: String,
        trim: true,
        default:
          'Master digital product selling, e-commerce, marketplaces, content creation, AI, freelancing, and online coaching across 9 mentor-led practical days.',
        maxlength: 500,
      },
      primaryCtaText: {
        type: String,
        trim: true,
        default: 'Start Learning →',
        maxlength: 60,
      },
      primaryCtaLink: { type: String, trim: true, default: 'courses', maxlength: 200 },
      secondaryCtaText: {
        type: String,
        trim: true,
        default: 'Explore 9-Day Program',
        maxlength: 60,
      },
      secondaryCtaLink: { type: String, trim: true, default: 'bundle', maxlength: 200 },
    },
    leadMentor: {
      mentorName: { type: String, trim: true, default: 'Manish Rawat', maxlength: 120 },
      roleBadge: {
        type: String,
        trim: true,
        default: 'Lead Mentor • Zinmatt Courses',
        maxlength: 140,
      },
      photoUrl: { type: String, trim: true, default: '/images/mentor-portrait.png' },
      badgeText: {
        type: String,
        trim: true,
        default: 'Zinmatt Courses • Practical Business & Career Training',
        maxlength: 160,
      },
      heading: {
        type: String,
        trim: true,
        default: 'Practical Courses & 9-Day Roadmap Built for',
        maxlength: 200,
      },
      headingHighlight: {
        type: String,
        trim: true,
        default: 'Real Income',
        maxlength: 80,
      },
      description: {
        type: String,
        trim: true,
        default:
          "Stop spending months on theory-heavy lectures. Across Zinmatt's structured 9-Day Business & Career Program, industry practitioners walk you step-by-step through digital product selling, e-commerce, Amazon & Flipkart marketplaces, creator monetization, practical AI workflows, client freelancing, and online coaching.",
        maxlength: 1200,
      },
      secondaryDescription: {
        type: String,
        trim: true,
        default:
          'Built for students, graduates, creators, and aspiring founders across India—learn at your pace by joining individual mentor sessions day-by-day at ₹199, or unlock all 9 days together inside the complete program bundle for just ₹4999.',
        maxlength: 1000,
      },
      highlights: {
        type: [highlightCardSchema],
        default: [],
      },
      primaryCtaText: {
        type: String,
        trim: true,
        default: 'Explore 9-Day Program',
        maxlength: 60,
      },
      bundleCtaText: {
        type: String,
        trim: true,
        default: 'Buy Full Bundle • ₹4999',
        maxlength: 60,
      },
    },
    whyStudy: {
      heading: {
        type: String,
        trim: true,
        default: 'Why Study Digital Marketing?',
        maxlength: 160,
      },
      subtitle: {
        type: String,
        trim: true,
        default:
          'Build future-proof, high-leverage skills trusted by startups, agencies, and online businesses.',
        maxlength: 400,
      },
      cards: {
        type: [whyStudyCardSchema],
        default: [],
      },
    },
    faqs: {
      heading: {
        type: String,
        trim: true,
        default: 'Frequently Asked Questions',
        maxlength: 160,
      },
      headingHighlight: {
        type: String,
        trim: true,
        default: '(FAQs)',
        maxlength: 60,
      },
      items: {
        type: [faqItemSchema],
        default: [],
      },
    },
    googleReviews: {
      sectionTitle: {
        type: String,
        trim: true,
        default: 'GOOGLE REVIEWS',
        maxlength: 80,
      },
      rating: { type: Number, min: 1, max: 5, default: 4.7 },
      totalReviewsLabel: {
        type: String,
        trim: true,
        default: '2400+ Reviews',
        maxlength: 80,
      },
      reviews: {
        type: [googleReviewItemSchema],
        default: [],
      },
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('HomepageContent', homepageContentSchema);
