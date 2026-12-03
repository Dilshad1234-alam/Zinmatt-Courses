import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FileText,
  HelpCircle,
  Lock,
  Maximize2,
  Menu,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Settings,
  Volume1,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { PAYMENTS_API_BASE, useAuth } from '../context/AuthContext';

// Uses PAYMENTS_API_BASE from AuthContext for local and production origins

const PLAYBACK_SPEEDS = [0.75, 1, 1.25, 1.5, 2];
const VIDEO_QUALITIES = ['Auto', '1080p HD', '720p'];

const formatSeconds = (totalSeconds) => {
  const safeTotal = Math.max(0, Math.floor(totalSeconds || 0));
  const hrs = Math.floor(safeTotal / 3600);
  const mins = Math.floor((safeTotal % 3600) / 60);
  const secs = safeTotal % 60;
  return [hrs, mins, secs].map((v) => String(v).padStart(2, '0')).join(':');
};

const buildDayModules = (day) => [
  {
    id: 'intro-setup',
    title: 'Introduction & Environment Setup',
    lessons: [
      {
        id: 'intro-overview',
        title: `Introduction to ${day.shortTitle}`,
        type: 'video',
        duration: '06:20',
        durationSec: 380,
        summary: `Welcome to ${day.dayLabel} led by ${day.mentor}. Get the complete blueprint of ${day.shortTitle} and understand how this module fits into the 9-Day Business & Career Program.`,
      },
      {
        id: 'mini-quiz-1',
        title: 'Mini Quiz #1',
        type: 'quiz',
        duration: '2 Questions',
        durationSec: 120,
        question: `What is the primary outcome of mastering ${day.topics[0]} in ${day.dayLabel}?`,
        options: [
          `Build a repeatable workflow starting from ${day.topics[0]}`,
          'Skip foundational strategy completely',
          'Avoid real-world client or customer feedback',
        ],
        correctIdx: 0,
        summary: 'Quick checkpoint to verify your grasp of the core foundation before moving forward.',
      },
      {
        id: 'topic-1',
        title: day.topics[0],
        type: 'video',
        duration: '14:15',
        durationSec: 855,
        summary: `Deep dive into "${day.topics[0]}" with live decision frameworks and actionable steps shared by ${day.mentor}.`,
      },
      {
        id: 'topic-2',
        title: day.topics[1],
        type: 'video',
        duration: '12:40',
        durationSec: 760,
        summary: `Hands-on walkthrough of "${day.topics[1]}" so you can execute without guesswork.`,
      },
      {
        id: 'mini-quiz-2',
        title: 'Mini Quiz #2',
        type: 'quiz',
        duration: '2 Questions',
        durationSec: 120,
        question: `Which step connects ${day.topics[0]} directly into execution?`,
        options: [
          `Structured implementation of ${day.topics[1]}`,
          'Waiting indefinitely without publishing',
          'Ignoring metrics and customer fit',
        ],
        correctIdx: 0,
        summary: 'Reinforce what you covered in the opening lessons before diving into core execution.',
      },
    ],
  },
  {
    id: 'module-2',
    title: day.topics[2],
    lessons: [
      {
        id: 'topic-3-video',
        title: `${day.topics[2]} — Practical Breakdown`,
        type: 'video',
        duration: '15:10',
        durationSec: 910,
        summary: `Step-by-step live demonstration covering "${day.topics[2]}" with clear templates and pricing/setup guidelines.`,
      },
      {
        id: 'assignment-1',
        title: 'Assignment 1: Action Sheet',
        type: 'assignment',
        duration: 'Worksheet',
        durationSec: 300,
        summary: `Complete your practical implementation sheet for "${day.topics[2]}" and review your setup checklist before advancing.`,
      },
    ],
  },
  {
    id: 'module-3',
    title: day.topics[3],
    lessons: [
      {
        id: 'topic-4-video',
        title: `${day.topics[3]} — Growth & Workflow`,
        type: 'video',
        duration: '13:35',
        durationSec: 815,
        summary: `Learn how practitioners handle "${day.topics[3]}" consistently for client delivery or business growth.`,
      },
    ],
  },
  {
    id: 'module-4',
    title: day.topics[4],
    lessons: [
      {
        id: 'topic-5-video',
        title: `${day.topics[4]} — Execution & Wrap-Up`,
        type: 'video',
        duration: '11:50',
        durationSec: 710,
        summary: `Final wrap-up covering "${day.topics[4]}" and connecting ${day.dayLabel} with your next 9-Day roadmap steps.`,
      },
    ],
  },
];

export default function CoursePreview({
  day,
  onNavigate,
  isOwned = false,
  onOpenLogin,
  onEnroll,
}) {
  const { isAuthenticated, token } = useAuth();
  const [serverAccessDenied, setServerAccessDenied] = useState(false);
  const modules = useMemo(() => buildDayModules(day), [day]);
  const allLessons = useMemo(
    () =>
      modules.flatMap((mod) =>
        mod.lessons.map((lesson) => ({ ...lesson, moduleTitle: mod.title }))
      ),
    [modules]
  );

  const [activeLessonId, setActiveLessonId] = useState(allLessons[0]?.id || 'intro-overview');
  const [openModules, setOpenModules] = useState(() => ({ 'intro-setup': true }));
  const [sidebarVisible, setSidebarVisible] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(1);
  const [quizAnswerIdx, setQuizAnswerIdx] = useState(null);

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
  const timelineRef = useRef(null);
  const volumeTrackRef = useRef(null);
  const settingsRef = useRef(null);
  const lastVolumeRef = useRef(75);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [day.id]);

  useEffect(() => {
    if (!isAuthenticated || !token || !isOwned) return undefined;
    let cancelled = false;

    fetch(`${PAYMENTS_API_BASE}/preview/${day.id}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (res) => {
        if (cancelled) return;
        const data = await res.json().catch(() => ({}));
        if (!cancelled && (res.status === 401 || res.status === 403 || data.hasAccess === false)) {
          setServerAccessDenied(true);
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [day.id, isAuthenticated, token, isOwned]);

  const currentIdx = Math.max(
    0,
    allLessons.findIndex((item) => item.id === activeLessonId)
  );
  const currentLesson = allLessons[currentIdx] || allLessons[0];
  const lessonDurationSec = currentLesson?.durationSec || 600;

  useEffect(() => {
    if (!isPlaying || isSeeking || currentLesson?.type !== 'video') return undefined;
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
  }, [isPlaying, isSeeking, currentLesson, lessonDurationSec, playbackSpeed]);

  // Sync HTML5 video element if present
  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl) return;
    videoEl.volume = Math.min(1, Math.max(0, volume / 100));
    videoEl.muted = isMuted || volume === 0;
    videoEl.playbackRate = playbackSpeed;
  }, [volume, isMuted, playbackSpeed, currentLesson]);

  const updateSeekFromClientX = useCallback(
    (clientX) => {
      const el = timelineRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0) return;
      const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
      const nextSec = Math.round(ratio * lessonDurationSec);
      setElapsedSec(nextSec);
      if (videoRef.current) {
        videoRef.current.currentTime = nextSec;
      }
    },
    [lessonDurationSec]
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

  const selectLesson = (lesson) => {
    setActiveLessonId(lesson.id);
    setElapsedSec(1);
    setIsPlaying(false);
    setQuizAnswerIdx(null);
    setShowSettings(false);
  };

  const handlePrev = () => {
    if (currentIdx > 0) {
      selectLesson(allLessons[currentIdx - 1]);
    }
  };

  const handleNext = () => {
    if (currentIdx < allLessons.length - 1) {
      const next = allLessons[currentIdx + 1];
      const ownerMod = modules.find((m) => m.lessons.some((l) => l.id === next.id));
      if (ownerMod) {
        setOpenModules((prev) => ({ ...prev, [ownerMod.id]: true }));
      }
      selectLesson(next);
    }
  };

  const toggleModule = (modId) => {
    setOpenModules((prev) => ({ ...prev, [modId]: !prev[modId] }));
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
              : `Enroll in ${day.title} to unlock interactive lessons, quizzes, and course access.`}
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
    <main className="flex-1 bg-[#ffffff] flex flex-col">
      {/* Top Preview Control Bar */}
      <div className="w-full bg-[#ffffff] border-b border-[#e5e5e5] px-3 sm:px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => onNavigate?.(`/courses/${day.id}`)}
              aria-label="Back to course details"
              className="w-9 h-9 rounded-lg border border-[#e5e5e5] hover:border-[#ff6100] text-[#000000] hover:text-[#ff6100] flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setSidebarVisible((prev) => !prev)}
              aria-label="Toggle curriculum sidebar"
              className="w-9 h-9 rounded-lg border border-[#e5e5e5] hover:border-[#ff6100] text-[#000000] hover:text-[#ff6100] flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              {sidebarVisible ? <X className="w-4 h-4 lg:hidden" /> : <Menu className="w-4 h-4 lg:hidden" />}
              <Menu className="w-4 h-4 hidden lg:block" />
            </button>

            <h1 className="font-heading font-bold text-base sm:text-lg text-[#000000] truncate">
              Preview - {day.title}
            </h1>
          </div>

          <div className="flex items-center gap-2 shrink-0 font-body">
            <button
              type="button"
              onClick={handlePrev}
              disabled={currentIdx <= 0}
              className={`inline-flex items-center gap-1 text-xs sm:text-sm font-semibold px-3.5 py-2 rounded-lg border transition-colors ${currentIdx <= 0
                  ? 'border-[#e5e5e5] text-[#525252]/50 bg-[#f8f8f8] cursor-not-allowed'
                  : 'border-[#e5e5e5] text-[#000000] hover:border-[#000000] bg-[#ffffff] cursor-pointer'
                }`}
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>

            <button
              type="button"
              onClick={handleNext}
              disabled={currentIdx >= allLessons.length - 1}
              className={`inline-flex items-center gap-1 text-xs sm:text-sm font-semibold px-4 py-2 rounded-lg transition-colors ${currentIdx >= allLessons.length - 1
                  ? 'bg-[#e5e5e5] text-[#525252] cursor-not-allowed'
                  : 'bg-[#ff6100] hover:bg-[#000000] text-[#ffffff] cursor-pointer'
                }`}
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Split LMS Workspace */}
      <div className="flex-1 flex flex-col lg:flex-row">
        {/* Left Collapsible Curriculum Sidebar */}
        {sidebarVisible && (
          <aside className="w-full lg:w-80 xl:w-88 shrink-0 bg-[#ffffff] border-b lg:border-b-0 lg:border-r border-[#e5e5e5] overflow-y-auto max-h-[420px] lg:max-h-none">
            <div className="divide-y divide-[#e5e5e5]">
              {modules.map((mod) => {
                const isOpen = Boolean(openModules[mod.id]);
                return (
                  <div key={mod.id}>
                    <button
                      type="button"
                      onClick={() => toggleModule(mod.id)}
                      aria-expanded={isOpen}
                      className="w-full flex items-center justify-between gap-2 px-4 py-3.5 text-left bg-[#f8f8f8] hover:bg-[#ffffff] transition-colors cursor-pointer"
                    >
                      <span className="font-heading font-bold text-xs sm:text-sm text-[#000000] leading-snug">
                        {mod.title}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#525252] shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180 text-[#ff6100]' : ''
                          }`}
                      />
                    </button>

                    {isOpen && (
                      <ul className="py-1 bg-[#ffffff]">
                        {mod.lessons.map((lesson) => {
                          const isActive = lesson.id === currentLesson.id;
                          const IconComp =
                            lesson.type === 'quiz'
                              ? HelpCircle
                              : lesson.type === 'assignment'
                                ? FileText
                                : BookOpen;
                          return (
                            <li key={lesson.id}>
                              <button
                                type="button"
                                onClick={() => selectLesson(lesson)}
                                className={`w-full flex items-start gap-2.5 px-4 py-2.5 text-left font-body transition-colors cursor-pointer ${isActive
                                    ? 'bg-[#ff6100]/10 border-l-4 border-[#ff6100] text-[#000000]'
                                    : 'border-l-4 border-transparent text-[#525252] hover:bg-[#f8f8f8] hover:text-[#000000]'
                                  }`}
                              >
                                <IconComp
                                  className={`w-4 h-4 mt-0.5 shrink-0 ${isActive ? 'text-[#ff6100]' : 'text-[#525252]'
                                    }`}
                                />
                                <div className="min-w-0 flex-1">
                                  <p
                                    className={`text-xs leading-snug ${isActive ? 'font-bold text-[#000000]' : 'font-medium'
                                      }`}
                                  >
                                    {lesson.title}
                                  </p>
                                  <p className="text-[11px] text-[#525252] mt-0.5">
                                    {lesson.duration}
                                  </p>
                                </div>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          </aside>
        )}

        {/* Right Main Learning Stage */}
        <section className="flex-1 bg-[#ffffff] px-5 sm:px-10 lg:px-14 xl:px-16 pt-3 pb-10">
          <div className="w-full">
            {currentLesson.type === 'quiz' ? (
              <div className="w-full min-h-[520px] sm:h-[620px] lg:h-[680px] xl:h-[740px] bg-[#000000] text-[#ffffff] border border-[#2e2e2e] p-6 sm:p-10 flex flex-col justify-between">
                <div>
                  <span className="inline-block font-body text-xs font-bold uppercase tracking-wider bg-[#ff6100] text-[#ffffff] px-3 py-1 rounded-full">
                    {currentLesson.title}
                  </span>
                  <h2 className="font-heading font-bold text-xl sm:text-2xl text-[#ffffff] mt-4 leading-snug">
                    {currentLesson.question}
                  </h2>

                  <div className="mt-6 space-y-2.5 font-body">
                    {currentLesson.options.map((opt, idx) => {
                      const picked = quizAnswerIdx === idx;
                      const isCorrect = picked && idx === currentLesson.correctIdx;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setQuizAnswerIdx(idx)}
                          className={`w-full text-left text-xs sm:text-sm px-4 py-3 rounded-lg border transition-colors cursor-pointer flex items-center justify-between gap-2 ${picked
                              ? isCorrect
                                ? 'bg-[#ff6100] border-[#ff6100] text-[#ffffff] font-semibold'
                                : 'bg-[#111111] border-[#ff6100] text-[#ffffff]'
                              : 'bg-[#111111] border-[#2e2e2e] text-[#e5e5e5] hover:border-[#ff6100]'
                            }`}
                        >
                          <span>{opt}</span>
                          {isCorrect && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {quizAnswerIdx !== null && (
                  <p className="font-body text-xs sm:text-sm text-[#e5e5e5] pt-3">
                    {quizAnswerIdx === currentLesson.correctIdx ? (
                      <strong className="text-[#ff6100]">Correct! </strong>
                    ) : (
                      <strong className="text-[#ff6100]">Try Option 1: </strong>
                    )}
                    Review the core execution framework in this module.
                  </p>
                )}
              </div>
            ) : (
              <div
                ref={playerContainerRef}
                className={`${
                  isExpandedStage && !isFullscreen
                    ? 'fixed inset-0 z-50 w-screen h-screen'
                    : isFullscreen
                      ? 'relative w-full h-full'
                      : 'relative w-full h-[380px] sm:h-[540px] lg:h-[660px] xl:h-[740px]'
                } overflow-hidden bg-[#111111] border border-[#2e2e2e] flex flex-col justify-between select-none`}
              >
                {/* Hidden/Optional Video Element Synced with Controls if videoUrl exists */}
                {currentLesson.videoUrl && (
                  <video
                    ref={videoRef}
                    src={currentLesson.videoUrl}
                    className="hidden"
                    playsInline
                  />
                )}

                {/* Full-Stage Background Cover Image */}
                <div className="absolute inset-0 bg-[#000000] overflow-hidden flex items-center">
                  <img
                    src={day.coverImage}
                    alt={day.title}
                    className="absolute inset-0 w-full h-full object-cover object-top"
                  />

                  {/* Smooth Dark Readability Overlay */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-r from-[#000000]/85 via-[#000000]/65 to-[#000000]/30"
                  />

                  {/* Intro Content Overlay */}
                  <div className="relative z-10 max-w-2xl p-6 sm:p-10">
                    <div className="inline-flex items-center gap-2 font-body text-[11px] font-bold uppercase tracking-wider text-[#ffffff] bg-[#ff6100] px-3 py-1 rounded-full">
                      <span>{day.dayLabel}</span>
                      <span>&bull;</span>
                      <span>ZINMATT SESSION</span>
                    </div>

                    <h2 className="font-heading font-bold text-xl sm:text-3xl lg:text-4xl text-[#ffffff] mt-4 leading-tight">
                      {currentLesson.title}
                    </h2>

                    <p className="hidden sm:block font-body text-xs sm:text-sm text-[#ffffff]/90 mt-3 max-w-lg leading-relaxed line-clamp-2">
                      {currentLesson.summary}
                    </p>
                  </div>
                </div>

                {/* Top Spacer so vertical flex keeps controls centered */}
                <div className="relative z-20 h-6" />

                {/* Center Video Player Controls (Wide Spaced Like Reference) */}
                <div className="relative z-20 flex items-center justify-center gap-16 sm:gap-28 lg:gap-44 px-4">
                  <button
                    type="button"
                    onClick={() =>
                      setElapsedSec((prev) => {
                        const next = Math.max(0, prev - 10);
                        if (videoRef.current) videoRef.current.currentTime = next;
                        return next;
                      })
                    }
                    aria-label="Rewind 10 seconds"
                    className="relative w-11 h-11 rounded-full bg-[#000000]/55 hover:bg-[#ff6100] text-[#ffffff] flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <RotateCcw className="w-6 h-6" />
                    <span className="absolute text-[9px] font-body font-bold mt-0.5">10</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsPlaying((prev) => !prev)}
                    aria-label={isPlaying ? 'Pause session' : 'Play session'}
                    className="w-12 h-12 rounded-full bg-[#000000]/55 hover:bg-[#ff6100] text-[#ffffff] flex items-center justify-center cursor-pointer transition-colors"
                  >
                    {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-0.5" />}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setElapsedSec((prev) => {
                        const next = Math.min(lessonDurationSec, prev + 10);
                        if (videoRef.current) videoRef.current.currentTime = next;
                        return next;
                      })
                    }
                    aria-label="Forward 10 seconds"
                    className="relative w-11 h-11 rounded-full bg-[#000000]/55 hover:bg-[#ff6100] text-[#ffffff] flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <RotateCw className="w-6 h-6" />
                    <span className="absolute text-[9px] font-body font-bold mt-0.5">10</span>
                  </button>
                </div>

                {/* Bottom Player Control Bar */}
                <div className="relative z-30 bg-[#000000]/85 border-t border-[#ffffff]/15 px-3 sm:px-4 pt-1 pb-2.5">
                  {/* Smooth Seekable Timeline (Click & Pointer Drag) */}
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
                        setElapsedSec((prev) => Math.min(lessonDurationSec, prev + 5));
                      } else if (e.key === 'ArrowLeft') {
                        e.preventDefault();
                        setElapsedSec((prev) => Math.max(0, prev - 5));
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

                  {/* Controls Row */}
                  <div className="flex items-center justify-between gap-4 text-xs font-body text-[#ffffff] pt-0.5">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setIsPlaying((prev) => !prev)}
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
                      {/* Volume Control (Mute Toggle + Smooth Draggable Slider) */}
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

                      {/* Settings Button & Popover */}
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

                      {/* Fullscreen / Expand Screen Toggle */}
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
            )}

            {/* Clean Lesson Title & Description Directly Below Player */}
            <div className="pt-4">
              <h2 className="font-heading font-bold text-xl sm:text-2xl text-[#000000]">
                {currentLesson.title}
              </h2>
              <p className="font-body text-xs sm:text-sm text-[#525252] mt-1.5 leading-relaxed">
                {currentLesson.moduleTitle} &bull; Lesson {currentIdx + 1} of {allLessons.length} &bull;{' '}
                {currentLesson.summary}
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
