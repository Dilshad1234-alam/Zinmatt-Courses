const YOUTUBE_ID_REGEX = /^[A-Za-z0-9_-]{6,20}$/;

/**
 * Extract a safe YouTube video ID from youtu.be, watch?v=, shorts/, embed/, or live/ URLs.
 */
export const extractYouTubeVideoId = (rawUrl) => {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) return '';

  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    return '';
  }

  const host = parsed.hostname.toLowerCase();
  let candidate = '';

  if (host === 'youtu.be' || host.endsWith('.youtu.be')) {
    candidate = parsed.pathname.replace(/^\/+/, '').split('/')[0] || '';
  } else if (
    host === 'youtube.com' ||
    host.endsWith('.youtube.com') ||
    host === 'youtube-nocookie.com' ||
    host.endsWith('.youtube-nocookie.com')
  ) {
    const pathname = parsed.pathname;
    if (pathname === '/watch' || pathname === '/watch/') {
      candidate = parsed.searchParams.get('v') || '';
    } else {
      const parts = pathname.split('/').filter(Boolean);
      if (
        parts.length >= 2 &&
        ['embed', 'shorts', 'live', 'v'].includes(parts[0].toLowerCase())
      ) {
        candidate = parts[1];
      }
    }
  }

  return YOUTUBE_ID_REGEX.test(candidate) ? candidate : '';
};

/**
 * Parse a course videoUrl into either:
 * - { kind: 'youtube', videoId, embedUrl, directUrl: '', rawUrl }
 * - { kind: 'direct', videoId: '', embedUrl: '', directUrl, rawUrl }
 * - { kind: 'none', videoId: '', embedUrl: '', directUrl: '', rawUrl: '' }
 */
export const parseCourseVideoUrl = (rawUrl) => {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) {
    return { kind: 'none', videoId: '', embedUrl: '', directUrl: '', rawUrl: '' };
  }

  const youtubeId = extractYouTubeVideoId(trimmed);
  if (youtubeId) {
    return {
      kind: 'youtube',
      videoId: youtubeId,
      embedUrl: `https://www.youtube.com/embed/${youtubeId}?rel=0&modestbranding=1&iv_load_policy=3`,
      directUrl: '',
      rawUrl: trimmed,
    };
  }

  const isSafeRelative = trimmed.startsWith('/') && !trimmed.startsWith('//');
  const isSafeHttp = /^https?:\/\//i.test(trimmed);
  if (!isSafeRelative && !isSafeHttp) {
    return { kind: 'none', videoId: '', embedUrl: '', directUrl: '', rawUrl: '' };
  }

  return {
    kind: 'direct',
    videoId: '',
    embedUrl: '',
    directUrl: trimmed,
    rawUrl: trimmed,
  };
};
