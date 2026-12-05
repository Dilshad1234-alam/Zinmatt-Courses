import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ListVideo,
  Lock,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Settings,
  Volume1,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  COURSES_API_BASE,
  PAYMENTS_API_BASE,
  useAuth,
} from '../context/AuthContext';
import { programDays } from '../data/coursesData';
import { parseCourseVideoUrl } from '../utils/videoPlayer';

const PLAYBACK_SPEEDS = [0.75, 1, 1.25, 1.5, 2];
const VIDEO_QUALITIES = ['Auto', '1080p HD', '720p'];

const formatSeconds = (totalSeconds) => {
  const safeTotal = Math.max(0, Math.floor(totalSeconds || 0));
  const hrs = Math.floor(safeTotal / 3600);
  const mins = Math.floor((safeTotal % 3600) / 60);
  const secs = safeTotal % 60;
  return [hrs, mins, secs].map((v) => String(v).padStart(2, '0')).join(':');
};

let ytApiPromise = null;

const loadYouTubeIframeApi = () => {
  if (typeof window === 'undefined') return Promise.resolve(null);
  if (window.YT && typeof window.YT.Player === 'function') {
    return Promise.resolve(window.YT);
  }
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise((resolve) => {
    const prevCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof prevCallback === 'function') {
        try {
          prevCallback();
        } catch {
          // Ignore prior callback errors
        }
      }
      resolve(window.YT || null);
    };

    if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      script.onerror = () => resolve(null);
      document.head.appendChild(script);
    }
  });

  return ytApiPromise;
};

export default function CoursePreview({
  day,
  courses = programDays,
  purchasedDayIds = [],
  onNavigate,
  isOwned = false,
  onOpenLogin,
  onEnroll,
}) {
  const { isAuthenticated, token } = useAuth();
  const [serverAccessDenied, setServerAccessDenied] = useState(false);
  const [liveCourseOverride, setLiveCourseOverride] = useState(null);
  const [liveSessionsList, setLiveSessionsList] = useState(null);
  const [mobilePlaylistOpen, setMobilePlaylistOpen] = useState(false);

  const sessionList = useMemo(() => {
    const base =
      Array.isArray(liveSessionsList) && liveSessionsList.length > 0
        ? liveSessionsList
        : Array.isArray(courses) && courses.length > 0
          ? courses
          : programDays;
    return [...base].sort((a, b) => (a.dayNumber || 0) - (b.dayNumber || 0));
  }, [liveSessionsList, courses]);

  const currentSessionIndex = sessionList.findIndex((item) => item.id === day.id);
  const prevSession =
    currentSessionIndex > 0 ? sessionList[currentSessionIndex - 1] : null;
  const nextSession =
    currentSessionIndex >= 0 && currentSessionIndex < sessionList.length - 1
      ? sessionList[currentSessionIndex + 1]
      : null;

  const overrideForDay =
    liveCourseOverride?.slug === day.id ? liveCourseOverride : null;
  const effectiveDay = useMemo(
    () =>
      overrideForDay
        ? {
            ...day,
            title: overrideForDay.title || day.title,
            mentor: overrideForDay.mentor || day.mentor,
            description: overrideForDay.description || day.description,
            topics:
              Array.isArray(overrideForDay.topics) && overrideForDay.topics.length > 0
                ? overrideForDay.topics
                : day.topics,
            imageUrl: overrideForDay.imageUrl || day.imageUrl || day.coverImage || '',
            coverImage: overrideForDay.imageUrl || day.coverImage || day.imageUrl || '',
            videoUrl:
              overrideForDay.videoUrl !== undefined
                ? overrideForDay.videoUrl
                : day.videoUrl || '',
          }
        : day,
    [day, overrideForDay]
  );

  const activeVideo = useMemo(
    () => parseCourseVideoUrl(effectiveDay.videoUrl || ''),
    [effectiveDay.videoUrl]
  );

  const [isPlaying, setIsPlaying] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [mediaDurationSec, setMediaDurationSec] = useState(0);

  const [volume, setVolume] = useState(75);
  const [isMuted, setIsMuted] = useState(false);
  const [isSeeking, setIsSeeking] = useState(false);
  const [isAdjustingVolume, setIsAdjustingVolume] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [videoQuality, setVideoQuality] = useState('Auto');
  const [showSettings, setShowSettings] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isExpandedStage, setIsExpandedStage] = useState(false);

  const playerContainerRef = useRef(null);
  const videoRef = useRef(null);
  const ytHostRef = useRef(null);
  const ytPlayerRef = useRef(null);
  const timelineRef = useRef(null);
  const volumeTrackRef = useRef(null);
  const settingsRef = useRef(null);
  const lastVolumeRef = useRef(75);
  const prevDayIdRef = useRef(day.id);

  const lessonDurationSec =
    mediaDurationSec > 0 ? Math.round(mediaDurationSec) : 380;

  useEffect(() => {
    if (prevDayIdRef.current === day.id) return;
    prevDayIdRef.current = day.id;
    setIsPlaying(false);
    setHasStarted(false);
    setElapsedSec(0);
    setMediaDurationSec(0);
    setServerAccessDenied(false);
    setShowSettings(false);
    setMobilePlaylistOpen(false);
  }, [day.id]);

  useEffect(() => {
    let cancelled = false;

    fetch(COURSES_API_BASE)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !Array.isArray(data?.courses) || data.courses.length === 0) return;
        const normalized = data.courses.map((item) => ({
          ...item,
          imageUrl: item.imageUrl || item.coverImage || '',
          coverImage: item.imageUrl || item.coverImage || '',
        }));
        setLiveSessionsList((prev) => {
          const current = Array.isArray(prev) && prev.length > 0 ? prev : courses;
          const isSame =
            Array.isArray(current) &&
            current.length === normalized.length &&
            normalized.every((item, idx) => {
              const cur = current[idx];
              return (
                cur &&
                cur.id === item.id &&
                cur.title === item.title &&
                cur.mentor === item.mentor &&
                (cur.imageUrl || cur.coverImage || '') === item.imageUrl &&
                (cur.videoUrl || '') === (item.videoUrl || '')
              );
            });
          return isSame ? prev : normalized;
        });
      })
      .catch(() => {});

    fetch(`${COURSES_API_BASE}/${day.id}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data?.course) return;
        const nextImg = data.course.imageUrl || data.course.coverImage || '';
        const nextVid = data.course.videoUrl || '';
        setLiveCourseOverride((prev) => {
          const base = prev?.slug === day.id ? prev : day;
          if (
            prev?.slug === day.id &&
            base.title === data.course.title &&
            base.mentor === data.course.mentor &&
            base.description === data.course.description &&
            (base.imageUrl || base.coverImage || '') === nextImg &&
            (base.videoUrl || '') === nextVid
          ) {
            return prev;
          }
          if (
            prev?.slug !== day.id &&
            day.title === data.course.title &&
            day.mentor === data.course.mentor &&
            day.description === data.course.description &&
            (day.imageUrl || day.coverImage || '') === nextImg &&
            (day.videoUrl || '') === nextVid
          ) {
            return prev;
          }
          return {
            ...(prev?.slug === day.id ? prev : { slug: day.id }),
            slug: day.id,
            title: data.course.title,
            mentor: data.course.mentor,
            description: data.course.description,
            topics: data.course.topics,
            imageUrl: nextImg,
            videoUrl: nextVid,
          };
        });
      })
      .catch(() => {});

    if (!isAuthenticated || !token || !isOwned) {
      return () => {
        cancelled = true;
      };
    }

    fetch(`${PAYMENTS_API_BASE}/preview/${day.id}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (res) => {
        if (cancelled) return;
        const data = await res.json().catch(() => ({}));
        if (cancelled) return;
        if (res.status === 401 || res.status === 403 || data.hasAccess === false) {
          setServerAccessDenied(true);
          return;
        }
        if (res.ok) {
          setLiveCourseOverride((prev) => {
            const base = prev?.slug === day.id ? prev : day;
            const nextTitle = data.title || base.title;
            const nextImage = data.imageUrl || base.imageUrl || base.coverImage || '';
            const nextVideo =
              data.videoUrl !== undefined ? data.videoUrl : base.videoUrl || '';
            if (
              base.title === nextTitle &&
              (base.imageUrl || base.coverImage || '') === nextImage &&
              (base.videoUrl || '') === nextVideo
            ) {
              return prev;
            }
            return {
              ...(prev?.slug === day.id ? prev : { slug: day.id }),
              slug: day.id,
              title: nextTitle,
              imageUrl: nextImage,
              videoUrl: nextVideo,
            };
          });
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [day, isAuthenticated, token, isOwned, courses]);

  // Mount and control YouTube IFrame API player cleanly with controls hidden (controls: 0)
  useEffect(() => {
    if (
      activeVideo.kind !== 'youtube' ||
      !activeVideo.videoId ||
      !isAuthenticated ||
      !isOwned ||
      serverAccessDenied
    ) {
      return undefined;
    }

    let cancelled = false;

    loadYouTubeIframeApi().then((YT) => {
      if (cancelled || !YT || !ytHostRef.current) return;

      const mountTarget = document.createElement('div');
      mountTarget.className = 'w-full h-full';
      ytHostRef.current.innerHTML = '';
      ytHostRef.current.appendChild(mountTarget);

      const player = new YT.Player(mountTarget, {
        width: '100%',
        height: '100%',
        videoId: activeVideo.videoId,
        playerVars: {
          controls: 0,
          modestbranding: 1,
          rel: 0,
          iv_load_policy: 3,
          disablekb: 1,
          fs: 0,
          playsinline: 1,
          cc_load_policy: 0,
          origin: window.location.origin,
        },
        events: {
          onReady: (event) => {
            if (cancelled) return;
            ytPlayerRef.current = event.target;
            const iframe = event.target.getIframe?.();
            if (iframe) {
              iframe.style.width = '100%';
              iframe.style.height = '100%';
              iframe.style.border = '0';
              iframe.style.pointerEvents = 'none';
            }
            const dur = event.target.getDuration?.();
            if (Number.isFinite(dur) && dur > 0) {
              setMediaDurationSec(dur);
            }
            try {
              event.target.setVolume?.(volume);
              if (isMuted || volume === 0) event.target.mute?.();
              else event.target.unMute?.();
              event.target.setPlaybackRate?.(playbackSpeed);
            } catch {
              // Ignore YT player readiness quirks
            }
          },
          onStateChange: (event) => {
            if (cancelled) return;
            const state = event.data;
            const YTState = YT.PlayerState || {
              ENDED: 0,
              PLAYING: 1,
              PAUSED: 2,
              BUFFERING: 3,
            };
            const dur = event.target.getDuration?.();
            if (Number.isFinite(dur) && dur > 0) {
              setMediaDurationSec(dur);
            }
            if (state === YTState.PLAYING) {
              setHasStarted(true);
              setIsPlaying(true);
            } else if (state === YTState.PAUSED) {
              setIsPlaying(false);
            } else if (state === YTState.ENDED) {
              setIsPlaying(false);
            }
          },
        },
      });

      ytPlayerRef.current = player;
    });

    const hostEl = ytHostRef.current;
    return () => {
      cancelled = true;
      const activePlayer = ytPlayerRef.current;
      ytPlayerRef.current = null;
      if (activePlayer && typeof activePlayer.destroy === 'function') {
        try {
          activePlayer.destroy();
        } catch {
          // Ignore destroy errors
        }
      }
      if (hostEl) {
        hostEl.innerHTML = '';
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeVideo.kind, activeVideo.videoId, isAuthenticated, isOwned, serverAccessDenied]);

  // Poll YouTube player current time while playing
  useEffect(() => {
    if (activeVideo.kind !== 'youtube' || !isPlaying || isSeeking) {
      return undefined;
    }

    const timer = window.setInterval(() => {
      const player = ytPlayerRef.current;
      if (!player || typeof player.getCurrentTime !== 'function') return;
      const cur = player.getCurrentTime();
      const dur = player.getDuration?.();
      if (Number.isFinite(dur) && dur > 0) {
        setMediaDurationSec(dur);
      }
      if (Number.isFinite(cur) && cur >= 0) {
        setElapsedSec(Math.floor(cur));
      }
    }, 250);

    return () => window.clearInterval(timer);
  }, [activeVideo.kind, isPlaying, isSeeking]);

  // Fallback timer only when no video URL is configured
  useEffect(() => {
    if (!isPlaying || isSeeking || activeVideo.kind !== 'none') {
      return undefined;
    }
    const stepMs = Math.max(150, Math.round(1000 / playbackSpeed));
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => {
        if (prev >= lessonDurationSec) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, stepMs);
    return () => window.clearInterval(timer);
  }, [isPlaying, isSeeking, lessonDurationSec, playbackSpeed, activeVideo.kind]);

  // Sync volume, mute, and playback rate for both HTML5 video & YouTube IFrame player
  useEffect(() => {
    const videoEl = videoRef.current;
    if (videoEl) {
      videoEl.volume = Math.min(1, Math.max(0, volume / 100));
      videoEl.muted = isMuted || volume === 0;
      videoEl.playbackRate = playbackSpeed;
    }

    const ytPlayer = ytPlayerRef.current;
    if (ytPlayer) {
      try {
        ytPlayer.setVolume?.(volume);
        if (isMuted || volume === 0) ytPlayer.mute?.();
        else ytPlayer.unMute?.();
        ytPlayer.setPlaybackRate?.(playbackSpeed);
      } catch {
        // Ignore if YT player is still initializing
      }
    }
  }, [volume, isMuted, playbackSpeed, activeVideo.kind, activeVideo.directUrl, activeVideo.videoId]);

  const togglePlayPause = useCallback(() => {
    if (activeVideo.kind === 'youtube') {
      const player = ytPlayerRef.current;
      if (!player) return;
      if (isPlaying) {
        player.pauseVideo?.();
        setIsPlaying(false);
      } else {
        setHasStarted(true);
        player.playVideo?.();
        setIsPlaying(true);
      }
      return;
    }

    const videoEl = videoRef.current;
    if (activeVideo.kind === 'direct' && videoEl) {
      if (videoEl.paused || videoEl.ended) {
        setHasStarted(true);
        videoEl.play().catch(() => {});
      } else {
        videoEl.pause();
      }
      return;
    }

    setHasStarted(true);
    setIsPlaying((prev) => !prev);
  }, [activeVideo.kind, isPlaying]);

  const seekToSecond = useCallback(
    (targetSec) => {
      const clamped = Math.min(lessonDurationSec, Math.max(0, Math.round(targetSec)));
      setElapsedSec(clamped);

      if (activeVideo.kind === 'youtube') {
        ytPlayerRef.current?.seekTo?.(clamped, true);
      } else if (videoRef.current) {
        videoRef.current.currentTime = clamped;
      }
    },
    [activeVideo.kind, lessonDurationSec]
  );

  const seekBySeconds = useCallback(
    (delta) => {
      let baseTime = elapsedSec;
      if (activeVideo.kind === 'youtube' && ytPlayerRef.current?.getCurrentTime) {
        const cur = ytPlayerRef.current.getCurrentTime();
        if (Number.isFinite(cur)) baseTime = cur;
      } else if (activeVideo.kind === 'direct' && videoRef.current) {
        baseTime = Number(videoRef.current.currentTime || 0);
      }
      seekToSecond(baseTime + delta);
    },
    [activeVideo.kind, elapsedSec, seekToSecond]
  );

  const updateSeekFromClientX = useCallback(
    (clientX) => {
      const el = timelineRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0) return;
      const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
      seekToSecond(ratio * lessonDurationSec);
    },
    [lessonDurationSec, seekToSecond]
  );

  const updateVolumeFromClientX = useCallback((clientX) => {
    const el = volumeTrackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    const nextVol = Math.round(ratio * 100);
    setVolume(nextVol);
    if (nextVol > 0) {
      lastVolumeRef.current = nextVol;
      setIsMuted(false);
    } else {
      setIsMuted(true);
    }
  }, []);

  useEffect(() => {
    if (!isSeeking) return undefined;
    const handleMove = (e) => updateSeekFromClientX(e.clientX);
    const handleUp = () => setIsSeeking(false);
    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
    };
  }, [isSeeking, updateSeekFromClientX]);

  useEffect(() => {
    if (!isAdjustingVolume) return undefined;
    const handleMove = (e) => updateVolumeFromClientX(e.clientX);
    const handleUp = () => setIsAdjustingVolume(false);
    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
    };
  }, [isAdjustingVolume, updateVolumeFromClientX]);

  useEffect(() => {
    const handleFsChange = () => {
      const active = Boolean(document.fullscreenElement);
      setIsFullscreen(active);
      if (!active) setIsExpandedStage(false);
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setShowSettings(false);
        setIsExpandedStage(false);
      }
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('fullscreenchange', handleFsChange);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  useEffect(() => {
    if (!showSettings) return undefined;
    const handleOutside = (e) => {
      if (settingsRef.current && !settingsRef.current.contains(e.target)) {
        setShowSettings(false);
      }
    };
    document.addEventListener('pointerdown', handleOutside);
    return () => document.removeEventListener('pointerdown', handleOutside);
  }, [showSettings]);

  const toggleMute = () => {
    if (isMuted || volume === 0) {
      const restored = lastVolumeRef.current > 0 ? lastVolumeRef.current : 75;
      setVolume(restored);
      setIsMuted(false);
    } else {
      lastVolumeRef.current = volume;
      setIsMuted(true);
    }
  };

  const handleToggleFullscreen = async () => {
    if (document.fullscreenElement) {
      await document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
      setIsExpandedStage(false);
      return;
    }
    if (isExpandedStage) {
      setIsExpandedStage(false);
      return;
    }
    const target = playerContainerRef.current;
    if (target?.requestFullscreen) {
      try {
        await target.requestFullscreen();
        setIsFullscreen(true);
        return;
      } catch {
        // Fallback below when browser fullscreen is restricted
      }
    }
    setIsExpandedStage(true);
  };

  const exactProgressPct =
    lessonDurationSec > 0
      ? Math.min(100, Math.max(0, (elapsedSec / lessonDurationSec) * 100))
      : 0;
  const effectiveVolume = isMuted ? 0 : volume;
  const isStageFullscreen = isFullscreen || isExpandedStage;
  const hasPreviewAccess = isAuthenticated && isOwned && !serverAccessDenied;

  if (!hasPreviewAccess) {
    return (
      <main className="flex-1 bg-[#f8f8f8] flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-[400px] bg-[#ffffff] border border-[#e5e5e5] rounded-2xl p-6 text-center shadow-lg space-y-4">
          <div className="w-11 h-11 rounded-xl bg-[#ff6100] text-[#ffffff] flex items-center justify-center mx-auto">
            <Lock className="w-5 h-5" />
          </div>
          <h1 className="font-heading font-bold text-xl text-[#000000]">
            {!isAuthenticated ? 'Login Required to Preview' : 'Course Preview Locked'}
          </h1>
          <p className="font-body text-xs sm:text-sm text-[#525252] leading-relaxed">
            {!isAuthenticated
              ? `Sign in to your account to verify ownership and access ${day.dayLabel} course preview.`
              : `Enroll in ${day.title} to unlock interactive lessons and full course playback.`}
          </p>
          <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => (!isAuthenticated ? onOpenLogin?.() : onEnroll?.(day))}
              className="flex-1 font-body text-xs sm:text-sm font-semibold bg-[#ff6100] hover:bg-[#000000] text-[#ffffff] px-4 py-2.5 rounded-lg transition-colors cursor-pointer"
            >
              {!isAuthenticated ? 'Log in / Sign up' : `Enroll @ ₹${day.price ?? 199}`}
            </button>
            <button
              type="button"
              onClick={() => onNavigate?.(`/courses/${day.id}`)}
              className="font-body text-xs sm:text-sm font-semibold border border-[#000000] text-[#000000] hover:bg-[#000000] hover:text-[#ffffff] px-4 py-2.5 rounded-lg transition-colors cursor-pointer"
            >
              Back to Course
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 bg-[#ffffff] flex flex-col min-h-[calc(100vh-4.5rem)]">
      {/* Clean Top Preview Bar */}
      <div className="w-full bg-[#ffffff] border-b border-[#e5e5e5] px-4 sm:px-6 lg:px-8 py-3">
        <div className="max-w-[1520px] mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => onNavigate?.(`/courses/${day.id}`)}
              aria-label="Back to course details"
              className="w-9 h-9 rounded-lg border border-[#e5e5e5] hover:border-[#ff6100] text-[#000000] hover:text-[#ff6100] flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <h1 className="font-heading font-bold text-base sm:text-lg text-[#000000] truncate">
              {effectiveDay.title}
            </h1>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setMobilePlaylistOpen((prev) => !prev)}
              aria-expanded={mobilePlaylistOpen}
              className="lg:hidden inline-flex items-center gap-1.5 font-body text-xs font-semibold border border-[#e5e5e5] bg-[#f8f8f8] hover:border-[#ff6100] text-[#000000] px-3 py-1.5 rounded-lg cursor-pointer"
            >
              <ListVideo className="w-3.5 h-3.5 text-[#ff6100]" />
              <span>Sessions ({sessionList.length})</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${
                  mobilePlaylistOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            <span className="font-body text-xs font-bold uppercase tracking-wider bg-[#ff6100] text-[#ffffff] px-3 py-1 rounded-full shrink-0">
              {effectiveDay.dayLabel} &bull; {effectiveDay.mentor}
            </span>
          </div>
        </div>
      </div>

      {/* Main Split Workspace: Left Day 1-9 Sessions Sidebar + Right Video Stage */}
      <section className="flex-1 bg-[#ffffff] px-4 sm:px-6 lg:px-8 py-5 sm:py-6">
        <div className="max-w-[1520px] mx-auto flex flex-col lg:flex-row gap-6 items-start">
          {/* Left Day 1-9 Sessions Playlist Sidebar */}
          <aside
            className={`${
              mobilePlaylistOpen ? 'block' : 'hidden'
            } lg:block w-full lg:w-80 xl:w-[340px] shrink-0 bg-[#f8f8f8] border border-[#e5e5e5] rounded-2xl overflow-hidden lg:sticky lg:top-20`}
          >
            <div className="px-4 py-3.5 bg-[#000000] text-[#ffffff] border-b border-[#2e2e2e] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <ListVideo className="w-4 h-4 text-[#ff6100] shrink-0" />
                <h2 className="font-heading font-bold text-sm truncate">
                  9-Day Sessions
                </h2>
              </div>
              <span className="font-body text-[11px] font-bold bg-[#ff6100] text-[#ffffff] px-2 py-0.5 rounded-full shrink-0">
                {sessionList.length} Days
              </span>
            </div>

            <nav
              aria-label="Course Sessions"
              className="divide-y divide-[#e5e5e5] max-h-[420px] lg:max-h-[calc(100vh-11rem)] overflow-y-auto"
            >
              {sessionList.map((sessionItem) => {
                const isActive = sessionItem.id === day.id;
                const isSessionUnlocked =
                  isActive ||
                  purchasedDayIds.length === 0 ||
                  purchasedDayIds.includes(sessionItem.id);
                const label = sessionItem.dayLabel || `Day ${sessionItem.dayNumber || ''}`;

                return (
                  <button
                    key={sessionItem.id}
                    type="button"
                    onClick={() => {
                      setMobilePlaylistOpen(false);
                      onNavigate?.(`/preview/${sessionItem.id}`);
                    }}
                    className={`w-full text-left px-4 py-3 flex items-start gap-3 transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#ffffff] border-l-4 border-[#ff6100]'
                        : 'bg-[#f8f8f8] hover:bg-[#ffffff] border-l-4 border-transparent'
                    }`}
                  >
                    <span
                      className={`mt-0.5 inline-flex items-center justify-center font-heading font-bold text-[11px] px-2 py-0.5 rounded shrink-0 ${
                        isActive
                          ? 'bg-[#ff6100] text-[#ffffff]'
                          : 'bg-[#000000] text-[#ffffff]'
                      }`}
                    >
                      {label}
                    </span>

                    <div className="min-w-0 flex-1">
                      <p
                        className={`font-body text-xs sm:text-[13px] leading-snug line-clamp-2 ${
                          isActive
                            ? 'font-bold text-[#000000]'
                            : 'font-semibold text-[#000000]'
                        }`}
                      >
                        {sessionItem.shortTitle || sessionItem.title}
                      </p>
                      <p className="font-body text-[11px] text-[#525252] mt-1 truncate">
                        {sessionItem.mentor}
                      </p>
                    </div>

                    <span className="mt-0.5 shrink-0">
                      {isSessionUnlocked ? (
                        <Play
                          className={`w-3.5 h-3.5 ${
                            isActive ? 'text-[#ff6100] fill-[#ff6100]' : 'text-[#525252]'
                          }`}
                        />
                      ) : (
                        <Lock className="w-3.5 h-3.5 text-[#525252]" />
                      )}
                    </span>
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Right Video Stage + Next/Previous Controls + Session Details */}
          <div className="flex-1 min-w-0 w-full">
            <div
              ref={playerContainerRef}
            className={`group/stage ${
              isExpandedStage && !isFullscreen
                ? 'fixed inset-0 z-50 w-screen h-screen rounded-none'
                : isFullscreen
                  ? 'relative w-full h-full'
                  : 'relative w-full aspect-video max-h-[760px] rounded-2xl'
            } overflow-hidden bg-[#000000] border border-[#2e2e2e] flex flex-col justify-between select-none shadow-2xl`}
          >
            {/* Video Layer: YouTube IFrame API (controls=0), Direct Video, or Fallback Cover */}
            {activeVideo.kind === 'youtube' ? (
              <>
                <div
                  ref={ytHostRef}
                  className="absolute inset-0 w-full h-full bg-[#000000] pointer-events-none"
                />

                {/* Pre-Play / Paused Clean Zinmatt Cover Layer */}
                {(!hasStarted || !isPlaying) && (
                  <div
                    className={`absolute inset-0 z-10 flex items-center ${
                      !hasStarted ? 'bg-[#000000]' : 'bg-[#000000]/55'
                    }`}
                  >
                    {!hasStarted && (effectiveDay.imageUrl || effectiveDay.coverImage) && (
                      <>
                        <img
                          src={effectiveDay.imageUrl || effectiveDay.coverImage}
                          alt={effectiveDay.title}
                          className="absolute inset-0 w-full h-full object-cover object-top"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-r from-[#000000]/85 via-[#000000]/65 to-[#000000]/30"
                        />
                        <div className="relative z-10 max-w-2xl p-6 sm:p-10">
                          <div className="inline-flex items-center gap-2 font-body text-[11px] font-bold uppercase tracking-wider text-[#ffffff] bg-[#ff6100] px-3 py-1 rounded-full">
                            <span>{effectiveDay.dayLabel}</span>
                            <span>&bull;</span>
                            <span>ZINMATT SESSION</span>
                          </div>
                          <h2 className="font-heading font-bold text-xl sm:text-3xl lg:text-4xl text-[#ffffff] mt-4 leading-tight">
                            {effectiveDay.title}
                          </h2>
                          <p className="hidden sm:block font-body text-xs sm:text-sm text-[#ffffff]/90 mt-3 max-w-lg leading-relaxed line-clamp-2">
                            {effectiveDay.description}
                          </p>
                        </div>
                      </>
                    )}
                  </div>
                )}

                {/* Click Surface Capturing Play/Pause Above Player Bar */}
                <button
                  type="button"
                  onClick={togglePlayPause}
                  aria-label={isPlaying ? 'Pause video' : 'Play video'}
                  className="absolute inset-x-0 top-0 bottom-16 z-15 cursor-pointer bg-transparent focus:outline-none"
                />
              </>
            ) : activeVideo.kind === 'direct' ? (
              <video
                key={`${effectiveDay.id}-${activeVideo.directUrl}`}
                ref={videoRef}
                src={activeVideo.directUrl}
                poster={effectiveDay.imageUrl || effectiveDay.coverImage || undefined}
                playsInline
                preload="metadata"
                onClick={togglePlayPause}
                onLoadedMetadata={(e) => {
                  const dur = e.currentTarget.duration;
                  if (Number.isFinite(dur) && dur > 0) {
                    setMediaDurationSec(dur);
                  }
                  e.currentTarget.volume = Math.min(1, Math.max(0, volume / 100));
                  e.currentTarget.muted = isMuted || volume === 0;
                  e.currentTarget.playbackRate = playbackSpeed;
                }}
                onTimeUpdate={(e) => {
                  if (!isSeeking) {
                    setElapsedSec(Math.floor(e.currentTarget.currentTime || 0));
                  }
                }}
                onPlay={() => {
                  setHasStarted(true);
                  setIsPlaying(true);
                }}
                onPause={() => setIsPlaying(false)}
                onEnded={() => setIsPlaying(false)}
                className="absolute inset-0 w-full h-full object-contain bg-[#000000] block cursor-pointer"
              />
            ) : (
              <div className="absolute inset-0 bg-[#000000] overflow-hidden flex items-center">
                {(effectiveDay.imageUrl || effectiveDay.coverImage) && (
                  <img
                    src={effectiveDay.imageUrl || effectiveDay.coverImage}
                    alt={effectiveDay.title}
                    className="absolute inset-0 w-full h-full object-cover object-top"
                  />
                )}

                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-r from-[#000000]/85 via-[#000000]/65 to-[#000000]/30"
                />

                <div className="relative z-10 max-w-2xl p-6 sm:p-10">
                  <div className="inline-flex items-center gap-2 font-body text-[11px] font-bold uppercase tracking-wider text-[#ffffff] bg-[#ff6100] px-3 py-1 rounded-full">
                    <span>{effectiveDay.dayLabel}</span>
                    <span>&bull;</span>
                    <span>ZINMATT SESSION</span>
                  </div>

                  <h2 className="font-heading font-bold text-xl sm:text-3xl lg:text-4xl text-[#ffffff] mt-4 leading-tight">
                    {effectiveDay.title}
                  </h2>

                  <p className="hidden sm:block font-body text-xs sm:text-sm text-[#ffffff]/90 mt-3 max-w-lg leading-relaxed line-clamp-2">
                    {effectiveDay.description}
                  </p>
                </div>
              </div>
            )}

            {/* Top Spacer so vertical flex keeps center controls centered */}
            <div className="relative z-20 h-6 pointer-events-none" />

            {/* Center Custom Player Controls (Rewind 10s, Play/Pause, Forward 10s) */}
            <div
              className={`relative z-20 flex items-center justify-center gap-12 sm:gap-24 lg:gap-36 px-4 pointer-events-none transition-opacity duration-200 ${
                activeVideo.kind !== 'none' && isPlaying
                  ? 'opacity-0 group-hover/stage:opacity-100'
                  : 'opacity-100'
              }`}
            >
              <button
                type="button"
                onClick={() => seekBySeconds(-10)}
                aria-label="Rewind 10 seconds"
                className="pointer-events-auto relative w-11 h-11 rounded-full bg-[#000000]/70 hover:bg-[#ff6100] text-[#ffffff] flex items-center justify-center cursor-pointer transition-colors"
              >
                <RotateCcw className="w-6 h-6" />
                <span className="absolute text-[9px] font-body font-bold mt-0.5">10</span>
              </button>

              <button
                type="button"
                onClick={togglePlayPause}
                aria-label={isPlaying ? 'Pause session' : 'Play session'}
                className="pointer-events-auto w-14 h-14 rounded-full bg-[#ff6100] hover:bg-[#000000] text-[#ffffff] flex items-center justify-center cursor-pointer transition-colors shadow-lg"
              >
                {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-0.5" />}
              </button>

              <button
                type="button"
                onClick={() => seekBySeconds(10)}
                aria-label="Forward 10 seconds"
                className="pointer-events-auto relative w-11 h-11 rounded-full bg-[#000000]/70 hover:bg-[#ff6100] text-[#ffffff] flex items-center justify-center cursor-pointer transition-colors"
              >
                <RotateCw className="w-6 h-6" />
                <span className="absolute text-[9px] font-body font-bold mt-0.5">10</span>
              </button>
            </div>

            {/* Bottom Custom Player Control Bar */}
            <div className="relative z-30 bg-[#000000]/90 border-t border-[#ffffff]/15 px-3 sm:px-5 pt-1 pb-2.5">
              {/* Seekable Progress Bar */}
              <div
                ref={timelineRef}
                role="slider"
                tabIndex={0}
                aria-label="Seek video timeline"
                aria-valuemin={0}
                aria-valuemax={lessonDurationSec}
                aria-valuenow={elapsedSec}
                onPointerDown={(e) => {
                  e.preventDefault();
                  setIsSeeking(true);
                  updateSeekFromClientX(e.clientX);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowRight') {
                    e.preventDefault();
                    seekBySeconds(5);
                  } else if (e.key === 'ArrowLeft') {
                    e.preventDefault();
                    seekBySeconds(-5);
                  }
                }}
                className="group relative w-full py-2 cursor-pointer touch-none"
              >
                <div className="relative w-full h-1.5 group-hover:h-2 bg-[#ffffff]/25 rounded-full transition-[height] duration-150">
                  <div
                    className={`h-full bg-[#ff6100] rounded-full ${
                      isSeeking ? '' : 'transition-[width] duration-150'
                    }`}
                    style={{ width: `${exactProgressPct}%` }}
                  />
                  <span
                    aria-hidden="true"
                    className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-[#ffffff] border-2 border-[#ff6100] shadow-md transition-transform duration-150 ${
                      isSeeking ? 'scale-125' : 'scale-95 group-hover:scale-125'
                    }`}
                    style={{ left: `${exactProgressPct}%` }}
                  />
                </div>
              </div>

              {/* Play/Pause, Time, Volume, Settings & Fullscreen */}
              <div className="flex items-center justify-between gap-4 text-xs font-body text-[#ffffff] pt-0.5">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={togglePlayPause}
                    aria-label={isPlaying ? 'Pause' : 'Play'}
                    className="text-[#ffffff] hover:text-[#ff6100] transition-colors cursor-pointer"
                  >
                    {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  </button>

                  <span className="font-mono tracking-tight text-[11px] sm:text-xs">
                    {formatSeconds(elapsedSec)} / {formatSeconds(lessonDurationSec)}
                  </span>
                </div>

                <div className="relative flex items-center gap-3 text-[#ffffff]/90">
                  {/* Volume Mute + Slider */}
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={toggleMute}
                      aria-label={effectiveVolume === 0 ? 'Unmute audio' : 'Mute audio'}
                      title={effectiveVolume === 0 ? 'Unmute' : `Mute (${effectiveVolume}%)`}
                      className="text-[#ffffff] hover:text-[#ff6100] transition-colors cursor-pointer shrink-0"
                    >
                      {effectiveVolume === 0 ? (
                        <VolumeX className="w-4 h-4 text-[#ff6100]" />
                      ) : effectiveVolume <= 50 ? (
                        <Volume1 className="w-4 h-4" />
                      ) : (
                        <Volume2 className="w-4 h-4" />
                      )}
                    </button>

                    <div
                      ref={volumeTrackRef}
                      role="slider"
                      tabIndex={0}
                      aria-label="Audio volume"
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={effectiveVolume}
                      title={`Volume: ${effectiveVolume}%`}
                      onPointerDown={(e) => {
                        e.preventDefault();
                        setIsAdjustingVolume(true);
                        updateVolumeFromClientX(e.clientX);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
                          e.preventDefault();
                          const nextVol = Math.min(100, effectiveVolume + 5);
                          setVolume(nextVol);
                          setIsMuted(false);
                          lastVolumeRef.current = nextVol;
                        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
                          e.preventDefault();
                          const nextVol = Math.max(0, effectiveVolume - 5);
                          setVolume(nextVol);
                          setIsMuted(nextVol === 0);
                        }
                      }}
                      className="group relative flex items-center w-16 sm:w-20 py-2 cursor-pointer touch-none"
                    >
                      <div className="relative w-full h-1.5 bg-[#ffffff]/30 rounded-full">
                        <div
                          className="h-full bg-[#ff6100] rounded-full"
                          style={{ width: `${effectiveVolume}%` }}
                        />
                        <span
                          aria-hidden="true"
                          className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-[#ffffff] border-2 border-[#ff6100] shadow transition-transform duration-150 ${
                            isAdjustingVolume
                              ? 'scale-125'
                              : 'scale-95 group-hover:scale-125'
                          }`}
                          style={{ left: `${effectiveVolume}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Settings Popover (Speed + Quality) */}
                  <div ref={settingsRef} className="relative flex items-center">
                    <button
                      type="button"
                      onClick={() => setShowSettings((prev) => !prev)}
                      aria-label="Player settings"
                      aria-expanded={showSettings}
                      className={`p-1 rounded transition-colors cursor-pointer ${
                        showSettings ? 'text-[#ff6100]' : 'text-[#ffffff] hover:text-[#ff6100]'
                      }`}
                    >
                      <Settings className="w-4 h-4 shrink-0" />
                    </button>

                    {showSettings && (
                      <div className="absolute bottom-full right-0 mb-3 w-60 bg-[#000000]/95 text-[#ffffff] border border-[#ffffff]/20 rounded-lg shadow-2xl p-3 z-40 font-body">
                        <div>
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#e5e5e5]/75 mb-2">
                            Playback Speed
                          </p>
                          <div className="grid grid-cols-5 gap-1">
                            {PLAYBACK_SPEEDS.map((speed) => {
                              const active = playbackSpeed === speed;
                              return (
                                <button
                                  key={speed}
                                  type="button"
                                  onClick={() => setPlaybackSpeed(speed)}
                                  className={`py-1.5 rounded text-[11px] font-semibold transition-colors cursor-pointer ${
                                    active
                                      ? 'bg-[#ff6100] text-[#ffffff]'
                                      : 'bg-[#111111] border border-[#2e2e2e] text-[#e5e5e5] hover:border-[#ff6100]'
                                  }`}
                                >
                                  {speed}x
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div className="mt-3 pt-3 border-t border-[#ffffff]/15">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#e5e5e5]/75 mb-2">
                            Quality
                          </p>
                          <div className="space-y-1">
                            {VIDEO_QUALITIES.map((q) => {
                              const active = videoQuality === q;
                              return (
                                <button
                                  key={q}
                                  type="button"
                                  onClick={() => setVideoQuality(q)}
                                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded text-xs transition-colors cursor-pointer ${
                                    active
                                      ? 'bg-[#ff6100] text-[#ffffff] font-semibold'
                                      : 'bg-[#111111] border border-[#2e2e2e] text-[#e5e5e5] hover:border-[#ff6100]'
                                  }`}
                                >
                                  <span>{q}</span>
                                  {active && <Check className="w-3.5 h-3.5" />}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Fullscreen Toggle */}
                  <button
                    type="button"
                    onClick={handleToggleFullscreen}
                    aria-label={isStageFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
                    className="p-1 rounded text-[#ffffff] hover:text-[#ff6100] transition-colors cursor-pointer"
                  >
                    {isStageFullscreen ? (
                      <Minimize2 className="w-4 h-4 shrink-0" />
                    ) : (
                      <Maximize2 className="w-4 h-4 shrink-0" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Previous / Next Navigation Bar Directly Below Video Card */}
          <div className="pt-4 flex flex-wrap items-center justify-between gap-3 font-body">
            <div>
              {prevSession && (
                <button
                  type="button"
                  onClick={() => onNavigate?.(`/preview/${prevSession.id}`)}
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold border border-[#e5e5e5] bg-[#ffffff] hover:border-[#000000] text-[#000000] px-4 py-2.5 rounded-xl transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4 shrink-0" />
                  <span>
                    Previous: {prevSession.dayLabel || `Day ${prevSession.dayNumber}`}
                  </span>
                </button>
              )}
            </div>

            <div className="ml-auto flex items-center gap-2.5">
              {nextSession ? (
                <button
                  type="button"
                  onClick={() => onNavigate?.(`/preview/${nextSession.id}`)}
                  className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold bg-[#ff6100] hover:bg-[#000000] text-[#ffffff] px-5 py-2.5 rounded-xl transition-colors cursor-pointer shadow-sm"
                >
                  <span>
                    Next: {nextSession.dayLabel || `Day ${nextSession.dayNumber}`}
                  </span>
                  <ChevronRight className="w-4 h-4 shrink-0" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onNavigate?.('/courses')}
                  className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold bg-[#000000] hover:bg-[#ff6100] text-[#ffffff] px-5 py-2.5 rounded-xl transition-colors cursor-pointer shadow-sm"
                >
                  <span>Back to Courses</span>
                  <ChevronRight className="w-4 h-4 shrink-0" />
                </button>
              )}
            </div>
          </div>

          {/* Session Details & Topics Covered Below Navigation */}
          <div className="pt-4 space-y-4">
            <div>
              <h2 className="font-heading font-bold text-xl sm:text-2xl text-[#000000]">
                {effectiveDay.title}
              </h2>
              <p className="font-body text-xs sm:text-sm text-[#525252] mt-1.5 leading-relaxed">
                Mentor: <strong className="text-[#000000]">{effectiveDay.mentor}</strong> &bull;{' '}
                {effectiveDay.description}
              </p>
            </div>

            {Array.isArray(effectiveDay.topics) && effectiveDay.topics.length > 0 && (
              <div className="bg-[#f8f8f8] border border-[#e5e5e5] rounded-xl p-4 sm:p-5">
                <p className="font-body text-xs font-bold uppercase tracking-wider text-[#525252] mb-3">
                  Topics Covered in {effectiveDay.dayLabel}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {effectiveDay.topics.map((topic) => (
                    <div
                      key={topic}
                      className="flex items-center gap-2 bg-[#ffffff] border border-[#e5e5e5] rounded-lg px-3 py-2"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#ff6100] shrink-0" />
                      <span className="font-body text-xs sm:text-sm font-medium text-[#000000]">
                        {topic}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          </div>
        </div>
      </section>
    </main>
  );
}
