import { useState } from 'react';
import {
  Award,
  Briefcase,
  Compass,
  Edit3,
  Globe,
  HelpCircle,
  Image as ImageIcon,
  Layers,
  Plus,
  Rocket,
  Save,
  Sparkles,
  Star,
  Trash2,
  TrendingUp,
  UserCheck,
} from 'lucide-react';
import {
  FaqItemModal,
  HighlightCardModal,
  ReviewItemModal,
  WhyStudyCardModal,
} from './HomepageModals';

const ICON_MAP = {
  TrendingUp,
  Layers,
  Globe,
  Sparkles,
  Award,
  Rocket,
  Briefcase,
  Compass,
};

const SECTION_TABS = [
  { id: 'hero', label: 'Hero Banner', icon: ImageIcon },
  { id: 'leadMentor', label: 'Lead Mentor Banner', icon: UserCheck },
  { id: 'whyStudy', label: 'Why Study Cards', icon: Sparkles },
  { id: 'faqs', label: 'FAQs', icon: HelpCircle },
  { id: 'googleReviews', label: 'Google Reviews', icon: Star },
];

export default function HomepageManager({ homepage, onSaveSection, saving }) {
  const [sectionTab, setSectionTab] = useState('hero');

  // Local editable drafts synced cleanly when opening/editing
  const [heroForm, setHeroForm] = useState(() => ({ ...homepage.hero }));
  const [mentorForm, setMentorForm] = useState(() => ({
    ...homepage.leadMentor,
    highlights: [...(homepage.leadMentor.highlights || [])],
  }));
  const [whyForm, setWhyForm] = useState(() => ({
    heading: homepage.whyStudy.heading,
    subtitle: homepage.whyStudy.subtitle,
  }));
  const [faqHeaderForm, setFaqHeaderForm] = useState(() => ({
    heading: homepage.faqs.heading,
    headingHighlight: homepage.faqs.headingHighlight,
  }));
  const [reviewsHeaderForm, setReviewsHeaderForm] = useState(() => ({
    sectionTitle: homepage.googleReviews.sectionTitle,
    rating: String(homepage.googleReviews.rating),
    totalReviewsLabel: homepage.googleReviews.totalReviewsLabel,
  }));

  const [highlightModal, setHighlightModal] = useState(null);
  const [whyModal, setWhyModal] = useState(null);
  const [faqModal, setFaqModal] = useState(null);
  const [reviewModal, setReviewModal] = useState(null);

  const highlights = mentorForm.highlights || [];
  const whyCards = homepage.whyStudy?.cards || [];
  const faqItems = homepage.faqs?.items || [];
  const reviewItems = homepage.googleReviews?.reviews || [];

  const handleSaveHero = (e) => {
    e.preventDefault();
    onSaveSection({ hero: heroForm }, 'Hero Banner updated.');
  };

  const handleSaveLeadMentor = (e) => {
    e.preventDefault();
    onSaveSection({ leadMentor: mentorForm }, 'Lead Mentor & Roadmap Banner updated.');
  };

  const handleSaveHighlightItem = async (item) => {
    const nextHighlights =
      highlightModal?.index !== undefined && highlightModal.index !== null
        ? highlights.map((h, idx) => (idx === highlightModal.index ? item : h))
        : [...highlights, item];
    const nextMentor = { ...mentorForm, highlights: nextHighlights };
    setMentorForm(nextMentor);
    setHighlightModal(null);
    await onSaveSection({ leadMentor: nextMentor }, 'Lead Mentor highlight cards updated.');
  };

  const handleDeleteHighlight = async (idx) => {
    const nextHighlights = highlights.filter((_, i) => i !== idx);
    const nextMentor = { ...mentorForm, highlights: nextHighlights };
    setMentorForm(nextMentor);
    await onSaveSection({ leadMentor: nextMentor }, 'Highlight card removed.');
  };

  const handleSaveWhyHeader = (e) => {
    e.preventDefault();
    onSaveSection(
      {
        whyStudy: {
          ...whyForm,
          cards: whyCards,
        },
      },
      'Why Study section heading updated.'
    );
  };

  const handleSaveWhyCard = async (card) => {
    const isEdit = whyModal?.index !== undefined && whyModal.index !== null;
    const nextCards = isEdit
      ? whyCards.map((c, idx) => (idx === whyModal.index ? card : c))
      : [...whyCards, card];
    setWhyModal(null);
    await onSaveSection(
      {
        whyStudy: {
          ...whyForm,
          cards: nextCards,
        },
      },
      isEdit ? 'Why Study card updated.' : 'Why Study card added.'
    );
  };

  const handleDeleteWhyCard = async (idx) => {
    const nextCards = whyCards.filter((_, i) => i !== idx);
    await onSaveSection(
      {
        whyStudy: {
          ...whyForm,
          cards: nextCards,
        },
      },
      'Why Study card deleted.'
    );
  };

  const handleSaveFaqHeader = (e) => {
    e.preventDefault();
    onSaveSection(
      {
        faqs: {
          ...faqHeaderForm,
          items: faqItems,
        },
      },
      'FAQs heading updated.'
    );
  };

  const handleSaveFaqItem = async (item) => {
    const isEdit = faqModal?.index !== undefined && faqModal.index !== null;
    const nextItems = isEdit
      ? faqItems.map((f, idx) => (idx === faqModal.index ? item : f))
      : [...faqItems, item];
    setFaqModal(null);
    await onSaveSection(
      {
        faqs: {
          ...faqHeaderForm,
          items: nextItems,
        },
      },
      isEdit ? 'FAQ updated.' : 'FAQ added.'
    );
  };

  const handleDeleteFaqItem = async (idx) => {
    const nextItems = faqItems.filter((_, i) => i !== idx);
    await onSaveSection(
      {
        faqs: {
          ...faqHeaderForm,
          items: nextItems,
        },
      },
      'FAQ deleted.'
    );
  };

  const handleSaveReviewsHeader = (e) => {
    e.preventDefault();
    onSaveSection(
      {
        googleReviews: {
          sectionTitle: reviewsHeaderForm.sectionTitle,
          rating: Number(reviewsHeaderForm.rating) || 4.7,
          totalReviewsLabel: reviewsHeaderForm.totalReviewsLabel,
          reviews: reviewItems,
        },
      },
      'Google Reviews summary updated.'
    );
  };

  const handleSaveReviewItem = async (review) => {
    const isEdit = reviewModal?.index !== undefined && reviewModal.index !== null;
    const nextReviews = isEdit
      ? reviewItems.map((r, idx) => (idx === reviewModal.index ? review : r))
      : [...reviewItems, review];
    setReviewModal(null);
    await onSaveSection(
      {
        googleReviews: {
          sectionTitle: reviewsHeaderForm.sectionTitle,
          rating: Number(reviewsHeaderForm.rating) || 4.7,
          totalReviewsLabel: reviewsHeaderForm.totalReviewsLabel,
          reviews: nextReviews,
        },
      },
      isEdit ? 'Google review updated.' : 'Google review added.'
    );
  };

  const handleDeleteReviewItem = async (idx) => {
    const nextReviews = reviewItems.filter((_, i) => i !== idx);
    await onSaveSection(
      {
        googleReviews: {
          sectionTitle: reviewsHeaderForm.sectionTitle,
          rating: Number(reviewsHeaderForm.rating) || 4.7,
          totalReviewsLabel: reviewsHeaderForm.totalReviewsLabel,
          reviews: nextReviews,
        },
      },
      'Google review deleted.'
    );
  };

  return (
    <div className="space-y-6">
      {/* Sub-Navigation Pills */}
      <div className="bg-[#ffffff] border border-[#e5e5e5] rounded-2xl p-2 flex flex-wrap gap-2">
        {SECTION_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = sectionTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSectionTab(tab.id)}
              className={`inline-flex items-center gap-2 font-body text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors cursor-pointer ${
                active
                  ? 'bg-[#000000] text-[#ffffff]'
                  : 'bg-[#f8f8f8] text-[#000000] hover:border-[#ff6100] hover:text-[#ff6100]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 1. HERO BANNER */}
      {sectionTab === 'hero' && (
        <section className="bg-[#ffffff] border border-[#e5e5e5] rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-[#e5e5e5]">
            <h2 className="font-heading font-bold text-lg text-[#000000]">
              Hero Banner Settings
            </h2>
            <p className="font-body text-xs text-[#525252] mt-0.5">
              Customize the top team banner image, headline, subheadline, and hero CTA buttons.
            </p>
          </div>

          <form onSubmit={handleSaveHero} className="p-6 space-y-5">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
              <div className="lg:col-span-2 space-y-4">
                <div>
                  <label className="block font-body text-xs font-semibold text-[#000000] mb-1">
                    Team Banner Image URL
                  </label>
                  <input
                    type="text"
                    required
                    value={heroForm.imageUrl}
                    onChange={(e) => setHeroForm((p) => ({ ...p, imageUrl: e.target.value }))}
                    placeholder="/image/zinmatt-team.png or https://..."
                    className="w-full font-body text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3.5 py-2.5 text-[#000000] focus:outline-none focus:border-[#ff6100]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-body text-xs font-semibold text-[#000000] mb-1">
                      Headline Prefix
                    </label>
                    <input
                      type="text"
                      required
                      value={heroForm.headlinePrefix}
                      onChange={(e) =>
                        setHeroForm((p) => ({ ...p, headlinePrefix: e.target.value }))
                      }
                      className="w-full font-body text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3.5 py-2.5 text-[#000000] focus:outline-none focus:border-[#ff6100]"
                    />
                  </div>
                  <div>
                    <label className="block font-body text-xs font-semibold text-[#000000] mb-1">
                      Highlighted Word (#ff6100)
                    </label>
                    <input
                      type="text"
                      value={heroForm.headlineHighlight}
                      onChange={(e) =>
                        setHeroForm((p) => ({ ...p, headlineHighlight: e.target.value }))
                      }
                      className="w-full font-body text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3.5 py-2.5 text-[#000000] focus:outline-none focus:border-[#ff6100]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-body text-xs font-semibold text-[#000000] mb-1">
                    Subheadline
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={heroForm.subheadline}
                    onChange={(e) => setHeroForm((p) => ({ ...p, subheadline: e.target.value }))}
                    className="w-full font-body text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3.5 py-2.5 text-[#000000] focus:outline-none focus:border-[#ff6100]"
                  />
                </div>
              </div>

              <div className="bg-[#000000] rounded-xl p-3 border border-[#e5e5e5]">
                <span className="block font-body text-[11px] font-bold uppercase tracking-wider text-[#ff6100] mb-2">
                  Banner Preview
                </span>
                <div className="aspect-[2479/1056] w-full rounded-lg overflow-hidden bg-[#000000] flex items-center justify-center">
                  {heroForm.imageUrl ? (
                    <img
                      src={heroForm.imageUrl}
                      alt="Hero team preview"
                      className="w-full h-full object-cover object-top"
                    />
                  ) : (
                    <ImageIcon className="w-6 h-6 text-[#525252]" />
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-[#e5e5e5]">
              <div>
                <label className="block font-body text-xs font-semibold text-[#000000] mb-1">
                  Primary Button Text
                </label>
                <input
                  type="text"
                  required
                  value={heroForm.primaryCtaText}
                  onChange={(e) =>
                    setHeroForm((p) => ({ ...p, primaryCtaText: e.target.value }))
                  }
                  className="w-full font-body text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3 py-2 text-[#000000] focus:outline-none focus:border-[#ff6100]"
                />
              </div>
              <div>
                <label className="block font-body text-xs font-semibold text-[#000000] mb-1">
                  Primary Button Target
                </label>
                <input
                  type="text"
                  value={heroForm.primaryCtaLink}
                  onChange={(e) =>
                    setHeroForm((p) => ({ ...p, primaryCtaLink: e.target.value }))
                  }
                  placeholder="courses or /courses"
                  className="w-full font-body text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3 py-2 text-[#000000] focus:outline-none focus:border-[#ff6100]"
                />
              </div>
              <div>
                <label className="block font-body text-xs font-semibold text-[#000000] mb-1">
                  Secondary Button Text
                </label>
                <input
                  type="text"
                  required
                  value={heroForm.secondaryCtaText}
                  onChange={(e) =>
                    setHeroForm((p) => ({ ...p, secondaryCtaText: e.target.value }))
                  }
                  className="w-full font-body text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3 py-2 text-[#000000] focus:outline-none focus:border-[#ff6100]"
                />
              </div>
              <div>
                <label className="block font-body text-xs font-semibold text-[#000000] mb-1">
                  Secondary Button Target
                </label>
                <input
                  type="text"
                  value={heroForm.secondaryCtaLink}
                  onChange={(e) =>
                    setHeroForm((p) => ({ ...p, secondaryCtaLink: e.target.value }))
                  }
                  placeholder="bundle or /courses"
                  className="w-full font-body text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3 py-2 text-[#000000] focus:outline-none focus:border-[#ff6100]"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 font-body text-sm font-bold bg-[#ff6100] hover:bg-[#000000] disabled:opacity-60 text-[#ffffff] px-5 py-2.5 rounded-lg transition-colors cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Saving...' : 'Save Hero Banner'}</span>
              </button>
            </div>
          </form>
        </section>
      )}

      {/* 2. LEAD MENTOR & ROADMAP PROMO BANNER */}
      {sectionTab === 'leadMentor' && (
        <div className="space-y-6">
          <section className="bg-[#ffffff] border border-[#e5e5e5] rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#e5e5e5]">
              <h2 className="font-heading font-bold text-lg text-[#000000]">
                Lead Mentor &amp; 9-Day Roadmap Banner
              </h2>
              <p className="font-body text-xs text-[#525252] mt-0.5">
                Update mentor details, portrait URL, roadmap heading, copy, and bundle CTA text.
              </p>
            </div>

            <form onSubmit={handleSaveLeadMentor} className="p-6 space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-5 items-start">
                <div className="lg:col-span-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-body text-xs font-semibold text-[#000000] mb-1">
                      Lead Mentor Name
                    </label>
                    <input
                      type="text"
                      required
                      value={mentorForm.mentorName}
                      onChange={(e) =>
                        setMentorForm((p) => ({ ...p, mentorName: e.target.value }))
                      }
                      className="w-full font-body text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3.5 py-2 text-[#000000] focus:outline-none focus:border-[#ff6100]"
                    />
                  </div>

                  <div>
                    <label className="block font-body text-xs font-semibold text-[#000000] mb-1">
                      Role Badge
                    </label>
                    <input
                      type="text"
                      required
                      value={mentorForm.roleBadge}
                      onChange={(e) =>
                        setMentorForm((p) => ({ ...p, roleBadge: e.target.value }))
                      }
                      className="w-full font-body text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3.5 py-2 text-[#000000] focus:outline-none focus:border-[#ff6100]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block font-body text-xs font-semibold text-[#000000] mb-1">
                      Mentor Photo URL
                    </label>
                    <input
                      type="text"
                      value={mentorForm.photoUrl}
                      onChange={(e) =>
                        setMentorForm((p) => ({ ...p, photoUrl: e.target.value }))
                      }
                      className="w-full font-body text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3.5 py-2 text-[#000000] focus:outline-none focus:border-[#ff6100]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block font-body text-xs font-semibold text-[#000000] mb-1">
                      Top Eyebrow Badge Text
                    </label>
                    <input
                      type="text"
                      value={mentorForm.badgeText}
                      onChange={(e) =>
                        setMentorForm((p) => ({ ...p, badgeText: e.target.value }))
                      }
                      className="w-full font-body text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3.5 py-2 text-[#000000] focus:outline-none focus:border-[#ff6100]"
                    />
                  </div>
                </div>

                <div className="bg-[#000000] rounded-xl p-3 border border-[#e5e5e5]">
                  <span className="block font-body text-[11px] font-bold uppercase tracking-wider text-[#ff6100] mb-2">
                    Portrait Preview
                  </span>
                  <div className="aspect-[4/5] w-full rounded-lg overflow-hidden bg-[#000000] flex items-end justify-center">
                    {mentorForm.photoUrl ? (
                      <img
                        src={mentorForm.photoUrl}
                        alt={mentorForm.mentorName}
                        className="w-full h-full object-contain object-bottom"
                      />
                    ) : (
                      <UserCheck className="w-6 h-6 text-[#525252] my-auto" />
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-body text-xs font-semibold text-[#000000] mb-1">
                    Section Heading
                  </label>
                  <input
                    type="text"
                    required
                    value={mentorForm.heading}
                    onChange={(e) => setMentorForm((p) => ({ ...p, heading: e.target.value }))}
                    className="w-full font-body text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3.5 py-2 text-[#000000] focus:outline-none focus:border-[#ff6100]"
                  />
                </div>
                <div>
                  <label className="block font-body text-xs font-semibold text-[#000000] mb-1">
                    Heading Highlight (#ff6100)
                  </label>
                  <input
                    type="text"
                    value={mentorForm.headingHighlight}
                    onChange={(e) =>
                      setMentorForm((p) => ({ ...p, headingHighlight: e.target.value }))
                    }
                    className="w-full font-body text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3.5 py-2 text-[#000000] focus:outline-none focus:border-[#ff6100]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-body text-xs font-semibold text-[#000000] mb-1">
                  Primary Description
                </label>
                <textarea
                  rows={3}
                  required
                  value={mentorForm.description}
                  onChange={(e) =>
                    setMentorForm((p) => ({ ...p, description: e.target.value }))
                  }
                  className="w-full font-body text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3.5 py-2 text-[#000000] focus:outline-none focus:border-[#ff6100]"
                />
              </div>

              <div>
                <label className="block font-body text-xs font-semibold text-[#000000] mb-1">
                  Secondary Description
                </label>
                <textarea
                  rows={2}
                  value={mentorForm.secondaryDescription}
                  onChange={(e) =>
                    setMentorForm((p) => ({ ...p, secondaryDescription: e.target.value }))
                  }
                  className="w-full font-body text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3.5 py-2 text-[#000000] focus:outline-none focus:border-[#ff6100]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-body text-xs font-semibold text-[#000000] mb-1">
                    Primary CTA Text
                  </label>
                  <input
                    type="text"
                    required
                    value={mentorForm.primaryCtaText}
                    onChange={(e) =>
                      setMentorForm((p) => ({ ...p, primaryCtaText: e.target.value }))
                    }
                    className="w-full font-body text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3.5 py-2 text-[#000000] focus:outline-none focus:border-[#ff6100]"
                  />
                </div>
                <div>
                  <label className="block font-body text-xs font-semibold text-[#000000] mb-1">
                    Bundle CTA Text
                  </label>
                  <input
                    type="text"
                    required
                    value={mentorForm.bundleCtaText}
                    onChange={(e) =>
                      setMentorForm((p) => ({ ...p, bundleCtaText: e.target.value }))
                    }
                    className="w-full font-body text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3.5 py-2 text-[#000000] focus:outline-none focus:border-[#ff6100]"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 font-body text-sm font-bold bg-[#ff6100] hover:bg-[#000000] disabled:opacity-60 text-[#ffffff] px-5 py-2.5 rounded-lg transition-colors cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>{saving ? 'Saving...' : 'Save Lead Mentor Banner'}</span>
                </button>
              </div>
            </form>
          </section>

          {/* Highlight Cards Sub-section */}
          <section className="bg-[#ffffff] border border-[#e5e5e5] rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#e5e5e5] flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-heading font-bold text-base text-[#000000]">
                  Banner Highlight Cards ({highlights.length})
                </h3>
                <p className="font-body text-xs text-[#525252]">
                  Add, edit, or remove the highlight cards displayed under the mentor copy.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setHighlightModal({ item: null, index: null })}
                className="inline-flex items-center gap-1.5 font-body text-xs font-bold bg-[#ff6100] hover:bg-[#000000] text-[#ffffff] px-3.5 py-2 rounded-lg transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Highlight</span>
              </button>
            </div>

            <div className="p-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
              {highlights.map((h, idx) => (
                <div
                  key={`highlight-${idx}`}
                  className="bg-[#f8f8f8] border border-[#e5e5e5] rounded-xl p-4 flex flex-col justify-between gap-3"
                >
                  <div>
                    <span className="block font-body text-[11px] font-bold uppercase tracking-wider text-[#ff6100]">
                      {h.label}
                    </span>
                    <p className="font-heading font-bold text-sm text-[#000000] mt-1">
                      {h.value}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setHighlightModal({ item: h, index: idx })}
                      className="font-body text-xs font-semibold border border-[#000000] text-[#000000] hover:bg-[#000000] hover:text-[#ffffff] px-2.5 py-1 rounded-md cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handleDeleteHighlight(idx)}
                      className="font-body text-xs font-semibold border border-[#e5e5e5] text-[#525252] hover:border-[#ff6100] hover:text-[#ff6100] px-2.5 py-1 rounded-md cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* 3. WHY STUDY CARDS */}
      {sectionTab === 'whyStudy' && (
        <div className="space-y-6">
          <section className="bg-[#ffffff] border border-[#e5e5e5] rounded-2xl p-6">
            <form onSubmit={handleSaveWhyHeader} className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-heading font-bold text-lg text-[#000000]">
                    Why Study Section Header
                  </h2>
                  <p className="font-body text-xs text-[#525252]">
                    Manage section title, subtitle, and benefit cards.
                  </p>
                </div>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 font-body text-xs sm:text-sm font-bold bg-[#000000] hover:bg-[#ff6100] text-[#ffffff] px-4 py-2 rounded-lg transition-colors cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Header</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-body text-xs font-semibold text-[#000000] mb-1">
                    Heading
                  </label>
                  <input
                    type="text"
                    required
                    value={whyForm.heading}
                    onChange={(e) => setWhyForm((p) => ({ ...p, heading: e.target.value }))}
                    className="w-full font-body text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3.5 py-2 text-[#000000] focus:outline-none focus:border-[#ff6100]"
                  />
                </div>
                <div>
                  <label className="block font-body text-xs font-semibold text-[#000000] mb-1">
                    Subtitle
                  </label>
                  <input
                    type="text"
                    required
                    value={whyForm.subtitle}
                    onChange={(e) => setWhyForm((p) => ({ ...p, subtitle: e.target.value }))}
                    className="w-full font-body text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3.5 py-2 text-[#000000] focus:outline-none focus:border-[#ff6100]"
                  />
                </div>
              </div>
            </form>
          </section>

          <section className="bg-[#ffffff] border border-[#e5e5e5] rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#e5e5e5] flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-heading font-bold text-base text-[#000000]">
                Benefit Cards ({whyCards.length})
              </h3>
              <button
                type="button"
                onClick={() => setWhyModal({ item: null, index: null })}
                className="inline-flex items-center gap-1.5 font-body text-xs sm:text-sm font-bold bg-[#ff6100] hover:bg-[#000000] text-[#ffffff] px-4 py-2 rounded-lg transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Card</span>
              </button>
            </div>

            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              {whyCards.map((card, idx) => {
                const Icon = ICON_MAP[card.iconName] || Sparkles;
                return (
                  <div
                    key={card.id || idx}
                    className="border border-[#e5e5e5] rounded-xl p-5 flex flex-col justify-between gap-4 bg-[#ffffff]"
                  >
                    <div className="flex items-start gap-3.5">
                      <span className="w-10 h-10 rounded-lg bg-[#ff6100]/10 border border-[#ff6100]/25 text-[#ff6100] flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5" />
                      </span>
                      <div className="min-w-0">
                        <h4 className="font-heading font-bold text-base text-[#000000]">
                          {card.title}
                        </h4>
                        <p className="font-body text-xs sm:text-sm text-[#525252] mt-1 leading-relaxed">
                          {card.description}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#e5e5e5]">
                      <button
                        type="button"
                        onClick={() => setWhyModal({ item: card, index: idx })}
                        className="inline-flex items-center gap-1 font-body text-xs font-semibold border border-[#000000] text-[#000000] hover:bg-[#000000] hover:text-[#ffffff] px-3 py-1.5 rounded-lg cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => handleDeleteWhyCard(idx)}
                        className="inline-flex items-center gap-1 font-body text-xs font-semibold border border-[#e5e5e5] text-[#525252] hover:border-[#ff6100] hover:text-[#ff6100] px-3 py-1.5 rounded-lg cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* 4. FAQS SECTION */}
      {sectionTab === 'faqs' && (
        <div className="space-y-6">
          <section className="bg-[#ffffff] border border-[#e5e5e5] rounded-2xl p-6">
            <form onSubmit={handleSaveFaqHeader} className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-heading font-bold text-lg text-[#000000]">
                    FAQs Section Header
                  </h2>
                  <p className="font-body text-xs text-[#525252]">
                    Update section heading or manage questions and answers below.
                  </p>
                </div>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 font-body text-xs sm:text-sm font-bold bg-[#000000] hover:bg-[#ff6100] text-[#ffffff] px-4 py-2 rounded-lg transition-colors cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Header</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-body text-xs font-semibold text-[#000000] mb-1">
                    Heading
                  </label>
                  <input
                    type="text"
                    required
                    value={faqHeaderForm.heading}
                    onChange={(e) =>
                      setFaqHeaderForm((p) => ({ ...p, heading: e.target.value }))
                    }
                    className="w-full font-body text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3.5 py-2 text-[#000000] focus:outline-none focus:border-[#ff6100]"
                  />
                </div>
                <div>
                  <label className="block font-body text-xs font-semibold text-[#000000] mb-1">
                    Highlighted Text (#ff6100)
                  </label>
                  <input
                    type="text"
                    value={faqHeaderForm.headingHighlight}
                    onChange={(e) =>
                      setFaqHeaderForm((p) => ({ ...p, headingHighlight: e.target.value }))
                    }
                    className="w-full font-body text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3.5 py-2 text-[#000000] focus:outline-none focus:border-[#ff6100]"
                  />
                </div>
              </div>
            </form>
          </section>

          <section className="bg-[#ffffff] border border-[#e5e5e5] rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#e5e5e5] flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-heading font-bold text-base text-[#000000]">
                FAQ Items ({faqItems.length})
              </h3>
              <button
                type="button"
                onClick={() => setFaqModal({ item: null, index: null })}
                className="inline-flex items-center gap-1.5 font-body text-xs sm:text-sm font-bold bg-[#ff6100] hover:bg-[#000000] text-[#ffffff] px-4 py-2 rounded-lg transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add FAQ</span>
              </button>
            </div>

            <div className="divide-y divide-[#e5e5e5]">
              {faqItems.map((faq, idx) => (
                <div
                  key={faq.id || idx}
                  className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4 hover:bg-[#f8f8f8]/60"
                >
                  <div className="space-y-1 min-w-0">
                    <h4 className="font-heading font-bold text-sm sm:text-base text-[#000000]">
                      {faq.question}
                    </h4>
                    <p className="font-body text-xs sm:text-sm text-[#525252] leading-relaxed">
                      {faq.answer}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setFaqModal({ item: faq, index: idx })}
                      className="inline-flex items-center gap-1 font-body text-xs font-semibold border border-[#000000] text-[#000000] hover:bg-[#000000] hover:text-[#ffffff] px-3 py-1.5 rounded-lg cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handleDeleteFaqItem(idx)}
                      className="inline-flex items-center gap-1 font-body text-xs font-semibold border border-[#e5e5e5] text-[#525252] hover:border-[#ff6100] hover:text-[#ff6100] px-3 py-1.5 rounded-lg cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* 5. GOOGLE REVIEWS SECTION */}
      {sectionTab === 'googleReviews' && (
        <div className="space-y-6">
          <section className="bg-[#ffffff] border border-[#e5e5e5] rounded-2xl p-6">
            <form onSubmit={handleSaveReviewsHeader} className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-heading font-bold text-lg text-[#000000]">
                    Google Reviews Summary
                  </h2>
                  <p className="font-body text-xs text-[#525252]">
                    Configure overall rating, total reviews label, and review cards.
                  </p>
                </div>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 font-body text-xs sm:text-sm font-bold bg-[#000000] hover:bg-[#ff6100] text-[#ffffff] px-4 py-2 rounded-lg transition-colors cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Summary</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-body text-xs font-semibold text-[#000000] mb-1">
                    Section Title
                  </label>
                  <input
                    type="text"
                    required
                    value={reviewsHeaderForm.sectionTitle}
                    onChange={(e) =>
                      setReviewsHeaderForm((p) => ({ ...p, sectionTitle: e.target.value }))
                    }
                    className="w-full font-body text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3.5 py-2 text-[#000000] focus:outline-none focus:border-[#ff6100]"
                  />
                </div>
                <div>
                  <label className="block font-body text-xs font-semibold text-[#000000] mb-1">
                    Overall Rating (1.0 – 5.0)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="1"
                    max="5"
                    required
                    value={reviewsHeaderForm.rating}
                    onChange={(e) =>
                      setReviewsHeaderForm((p) => ({ ...p, rating: e.target.value }))
                    }
                    className="w-full font-body text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3.5 py-2 text-[#000000] focus:outline-none focus:border-[#ff6100]"
                  />
                </div>
                <div>
                  <label className="block font-body text-xs font-semibold text-[#000000] mb-1">
                    Total Reviews Label
                  </label>
                  <input
                    type="text"
                    required
                    value={reviewsHeaderForm.totalReviewsLabel}
                    onChange={(e) =>
                      setReviewsHeaderForm((p) => ({
                        ...p,
                        totalReviewsLabel: e.target.value,
                      }))
                    }
                    placeholder="2400+ Reviews"
                    className="w-full font-body text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3.5 py-2 text-[#000000] focus:outline-none focus:border-[#ff6100]"
                  />
                </div>
              </div>
            </form>
          </section>

          <section className="bg-[#ffffff] border border-[#e5e5e5] rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#e5e5e5] flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-heading font-bold text-base text-[#000000]">
                Google Review Cards ({reviewItems.length})
              </h3>
              <button
                type="button"
                onClick={() => setReviewModal({ item: null, index: null })}
                className="inline-flex items-center gap-1.5 font-body text-xs sm:text-sm font-bold bg-[#ff6100] hover:bg-[#000000] text-[#ffffff] px-4 py-2 rounded-lg transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Review</span>
              </button>
            </div>

            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              {reviewItems.map((rev, idx) => {
                const stars = Math.min(5, Math.max(1, Math.round(rev.rating || 5)));
                const avatar = rev.avatarUrl || rev.avatarImage || '';
                return (
                  <div
                    key={rev.id || idx}
                    className="border border-[#e5e5e5] rounded-xl p-5 flex flex-col justify-between gap-3 bg-[#ffffff]"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          {avatar ? (
                            <img
                              src={avatar}
                              alt={rev.name}
                              className="w-9 h-9 rounded-full object-cover border border-[#e5e5e5] shrink-0"
                            />
                          ) : (
                            <span
                              className={`w-9 h-9 rounded-full font-body text-xs font-bold text-[#ffffff] flex items-center justify-center shrink-0 ${
                                rev.avatarDark ? 'bg-[#000000]' : 'bg-[#ff6100]'
                              }`}
                            >
                              {(rev.name || 'S').charAt(0).toUpperCase()}
                            </span>
                          )}
                          <div className="min-w-0">
                            <p className="font-heading font-bold text-sm text-[#000000] truncate">
                              {rev.name}
                            </p>
                            <p className="font-body text-[11px] text-[#525252] truncate">
                              {rev.meta} • {rev.time}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-0.5 shrink-0">
                          {[0, 1, 2, 3, 4].map((s) => (
                            <Star
                              key={`admin-rev-star-${idx}-${s}`}
                              className={`w-3.5 h-3.5 ${
                                s < stars ? 'text-[#ff6100] fill-[#ff6100]' : 'text-[#e5e5e5]'
                              }`}
                            />
                          ))}
                        </div>
                      </div>

                      <p className="font-body text-xs sm:text-sm text-[#525252] leading-relaxed">
                        {rev.text}
                      </p>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#e5e5e5]">
                      <button
                        type="button"
                        onClick={() => setReviewModal({ item: rev, index: idx })}
                        className="inline-flex items-center gap-1 font-body text-xs font-semibold border border-[#000000] text-[#000000] hover:bg-[#000000] hover:text-[#ffffff] px-3 py-1.5 rounded-lg cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => handleDeleteReviewItem(idx)}
                        className="inline-flex items-center gap-1 font-body text-xs font-semibold border border-[#e5e5e5] text-[#525252] hover:border-[#ff6100] hover:text-[#ff6100] px-3 py-1.5 rounded-lg cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {highlightModal && (
        <HighlightCardModal
          initialItem={highlightModal.item}
          onClose={() => setHighlightModal(null)}
          onSave={handleSaveHighlightItem}
        />
      )}

      {whyModal && (
        <WhyStudyCardModal
          initialCard={whyModal.item}
          onClose={() => setWhyModal(null)}
          onSave={handleSaveWhyCard}
          saving={saving}
        />
      )}

      {faqModal && (
        <FaqItemModal
          initialFaq={faqModal.item}
          onClose={() => setFaqModal(null)}
          onSave={handleSaveFaqItem}
          saving={saving}
        />
      )}

      {reviewModal && (
        <ReviewItemModal
          initialReview={reviewModal.item}
          onClose={() => setReviewModal(null)}
          onSave={handleSaveReviewItem}
          saving={saving}
        />
      )}
    </div>
  );
}
