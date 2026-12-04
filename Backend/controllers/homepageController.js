const HomepageContent = require('../models/HomepageContent');
const {
  DEFAULT_HOMEPAGE_CONTENT,
  ensureDefaultHomepageSeeded,
} = require('../utils/defaultHomepageContent');

const VALID_ICONS = new Set([
  'TrendingUp',
  'Layers',
  'Globe',
  'Sparkles',
  'Award',
  'Rocket',
  'Briefcase',
  'Compass',
]);

const isSafeUrlOrAnchor = (value) => {
  const raw = String(value || '').trim();
  if (!raw) return true;
  if (/^(javascript|data|vbscript):/i.test(raw)) return false;
  if (raw.startsWith('//')) return false;
  return true;
};

const isSafeImageUrl = (value) => {
  const raw = String(value || '').trim();
  if (!raw) return true;
  if (raw.startsWith('/') && !raw.startsWith('//')) return true;
  return /^https?:\/\//i.test(raw);
};

const cleanText = (value, fallback, maxLen = 500) => {
  if (value === undefined || value === null) return fallback;
  return String(value).trim().slice(0, maxLen);
};

const mergeWithFallbacks = (doc) => {
  const src = doc || {};
  const d = DEFAULT_HOMEPAGE_CONTENT;

  return {
    _id: src._id,
    key: src.key || 'default',
    hero: {
      ...d.hero,
      ...(src.hero || {}),
    },
    leadMentor: {
      ...d.leadMentor,
      ...(src.leadMentor || {}),
      highlights: Array.isArray(src.leadMentor?.highlights)
        ? src.leadMentor.highlights
        : d.leadMentor.highlights,
    },
    whyStudy: {
      ...d.whyStudy,
      ...(src.whyStudy || {}),
      cards: Array.isArray(src.whyStudy?.cards)
        ? src.whyStudy.cards
        : d.whyStudy.cards,
    },
    faqs: {
      ...d.faqs,
      ...(src.faqs || {}),
      items: Array.isArray(src.faqs?.items)
        ? src.faqs.items
        : d.faqs.items,
    },
    googleReviews: {
      ...d.googleReviews,
      ...(src.googleReviews || {}),
      reviews: Array.isArray(src.googleReviews?.reviews)
        ? src.googleReviews.reviews
        : d.googleReviews.reviews,
    },
    updatedAt: src.updatedAt,
  };
};

const sanitizeHomepagePayload = (body = {}, currentDoc = DEFAULT_HOMEPAGE_CONTENT) => {
  const current = mergeWithFallbacks(currentDoc);
  const updates = {};

  if (body.hero && typeof body.hero === 'object') {
    const h = body.hero;
    if (h.imageUrl !== undefined && !isSafeImageUrl(h.imageUrl)) {
      return { error: 'Hero image URL must start with "/", "http://", or "https://".' };
    }
    if (
      (h.primaryCtaLink !== undefined && !isSafeUrlOrAnchor(h.primaryCtaLink)) ||
      (h.secondaryCtaLink !== undefined && !isSafeUrlOrAnchor(h.secondaryCtaLink))
    ) {
      return { error: 'Hero CTA links cannot use unsafe protocols.' };
    }
    updates.hero = {
      imageUrl: cleanText(h.imageUrl, current.hero.imageUrl, 500),
      headlinePrefix: cleanText(h.headlinePrefix, current.hero.headlinePrefix, 160),
      headlineHighlight: cleanText(h.headlineHighlight, current.hero.headlineHighlight, 80),
      subheadline: cleanText(h.subheadline, current.hero.subheadline, 500),
      primaryCtaText: cleanText(h.primaryCtaText, current.hero.primaryCtaText, 60),
      primaryCtaLink: cleanText(h.primaryCtaLink, current.hero.primaryCtaLink, 200),
      secondaryCtaText: cleanText(h.secondaryCtaText, current.hero.secondaryCtaText, 60),
      secondaryCtaLink: cleanText(h.secondaryCtaLink, current.hero.secondaryCtaLink, 200),
    };
  }

  if (body.leadMentor && typeof body.leadMentor === 'object') {
    const m = body.leadMentor;
    if (m.photoUrl !== undefined && !isSafeImageUrl(m.photoUrl)) {
      return { error: 'Lead mentor photo URL must start with "/", "http://", or "https://".' };
    }

    let highlights = current.leadMentor.highlights;
    if (m.highlights !== undefined) {
      if (!Array.isArray(m.highlights)) {
        return { error: 'Lead mentor highlights must be a list.' };
      }
      highlights = m.highlights
        .map((item) => ({
          label: cleanText(item?.label, '', 80),
          value: cleanText(item?.value, '', 120),
        }))
        .filter((item) => item.label && item.value)
        .slice(0, 6);
    }

    updates.leadMentor = {
      mentorName: cleanText(m.mentorName, current.leadMentor.mentorName, 120),
      roleBadge: cleanText(m.roleBadge, current.leadMentor.roleBadge, 140),
      photoUrl: cleanText(m.photoUrl, current.leadMentor.photoUrl, 500),
      badgeText: cleanText(m.badgeText, current.leadMentor.badgeText, 160),
      heading: cleanText(m.heading, current.leadMentor.heading, 200),
      headingHighlight: cleanText(m.headingHighlight, current.leadMentor.headingHighlight, 80),
      description: cleanText(m.description, current.leadMentor.description, 1200),
      secondaryDescription: cleanText(
        m.secondaryDescription,
        current.leadMentor.secondaryDescription,
        1000
      ),
      highlights,
      primaryCtaText: cleanText(m.primaryCtaText, current.leadMentor.primaryCtaText, 60),
      bundleCtaText: cleanText(m.bundleCtaText, current.leadMentor.bundleCtaText, 60),
    };
  }

  if (body.whyStudy && typeof body.whyStudy === 'object') {
    const w = body.whyStudy;
    let cards = current.whyStudy.cards;
    if (w.cards !== undefined) {
      if (!Array.isArray(w.cards)) {
        return { error: 'Why Study cards must be a list.' };
      }
      cards = w.cards
        .map((card, idx) => ({
          id: cleanText(card?.id, `why-card-${Date.now()}-${idx}`, 80) || `why-card-${idx}`,
          iconName: VALID_ICONS.has(card?.iconName) ? card.iconName : 'Sparkles',
          title: cleanText(card?.title, '', 160),
          description: cleanText(card?.description, '', 600),
        }))
        .filter((card) => card.title && card.description)
        .slice(0, 12);
    }

    updates.whyStudy = {
      heading: cleanText(w.heading, current.whyStudy.heading, 160),
      subtitle: cleanText(w.subtitle, current.whyStudy.subtitle, 400),
      cards,
    };
  }

  if (body.faqs && typeof body.faqs === 'object') {
    const f = body.faqs;
    let items = current.faqs.items;
    if (f.items !== undefined) {
      if (!Array.isArray(f.items)) {
        return { error: 'FAQ items must be a list.' };
      }
      items = f.items
        .map((item, idx) => ({
          id: cleanText(item?.id, `faq-${Date.now()}-${idx}`, 80) || `faq-${idx}`,
          question: cleanText(item?.question, '', 300),
          answer: cleanText(item?.answer, '', 1500),
        }))
        .filter((item) => item.question && item.answer)
        .slice(0, 30);
    }

    updates.faqs = {
      heading: cleanText(f.heading, current.faqs.heading, 160),
      headingHighlight: cleanText(f.headingHighlight, current.faqs.headingHighlight, 60),
      items,
    };
  }

  if (body.googleReviews && typeof body.googleReviews === 'object') {
    const g = body.googleReviews;
    let rating = current.googleReviews.rating;
    if (g.rating !== undefined) {
      const parsed = Number(g.rating);
      if (!Number.isFinite(parsed) || parsed < 1 || parsed > 5) {
        return { error: 'Google Reviews rating must be a number between 1 and 5.' };
      }
      rating = Math.round(parsed * 10) / 10;
    }

    let reviews = current.googleReviews.reviews;
    if (g.reviews !== undefined) {
      if (!Array.isArray(g.reviews)) {
        return { error: 'Google Reviews list must be an array.' };
      }
      for (const rev of g.reviews) {
        if (rev?.avatarUrl !== undefined && !isSafeImageUrl(rev.avatarUrl)) {
          return { error: 'Reviewer avatar URL must start with "/", "http://", or "https://".' };
        }
      }
      reviews = g.reviews
        .map((rev, idx) => {
          const parsedStars = Number(rev?.rating ?? 5);
          const safeStars = Number.isFinite(parsedStars)
            ? Math.min(5, Math.max(1, Math.round(parsedStars)))
            : 5;
          return {
            id: cleanText(rev?.id, `review-${Date.now()}-${idx}`, 80) || `review-${idx}`,
            name: cleanText(rev?.name, '', 120),
            avatarUrl: cleanText(rev?.avatarUrl ?? rev?.avatarImage, '', 500),
            meta: cleanText(rev?.meta, '1 review', 120) || '1 review',
            rating: safeStars,
            time: cleanText(rev?.time, 'Recently', 80) || 'Recently',
            text: cleanText(rev?.text, '', 1000),
            avatarDark: Boolean(rev?.avatarDark),
          };
        })
        .filter((rev) => rev.name && rev.text)
        .slice(0, 50);
    }

    updates.googleReviews = {
      sectionTitle: cleanText(g.sectionTitle, current.googleReviews.sectionTitle, 80),
      rating,
      totalReviewsLabel: cleanText(
        g.totalReviewsLabel,
        current.googleReviews.totalReviewsLabel,
        80
      ),
      reviews,
    };
  }

  if (Object.keys(updates).length === 0) {
    return { error: 'No valid homepage sections provided to update.' };
  }

  return { updates };
};

/**
 * GET /api/homepage
 */
const getHomepageContent = async (_req, res, next) => {
  try {
    const doc = await ensureDefaultHomepageSeeded();
    return res.status(200).json({
      success: true,
      homepage: mergeWithFallbacks(doc),
    });
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/homepage
 */
const updateHomepageContent = async (req, res, next) => {
  try {
    const current = await ensureDefaultHomepageSeeded();
    const validation = sanitizeHomepagePayload(req.body, current);
    if (validation.error) {
      return res.status(400).json({
        success: false,
        message: validation.error,
      });
    }

    const updated = await HomepageContent.findOneAndUpdate(
      { key: 'default' },
      { $set: validation.updates },
      { new: true, upsert: true, runValidators: true }
    ).lean();

    return res.status(200).json({
      success: true,
      homepage: mergeWithFallbacks(updated),
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getHomepageContent,
  updateHomepageContent,
  _helpers: {
    isSafeImageUrl,
    isSafeUrlOrAnchor,
    mergeWithFallbacks,
    sanitizeHomepagePayload,
  },
};
