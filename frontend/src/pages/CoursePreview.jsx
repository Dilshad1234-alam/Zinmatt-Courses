import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FileText,
  HelpCircle,
  Maximize2,
  Menu,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Settings,
  Volume2,
  X,
} from 'lucide-react';

const formatSeconds = (totalSeconds) => {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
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

export default function CoursePreview({ day, onNavigate }) {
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

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [day.id]);

  const currentIdx = Math.max(
    0,
    allLessons.findIndex((item) => item.id === activeLessonId)
  );
  const currentLesson = allLessons[currentIdx] || allLessons[0];

  useEffect(() => {
    if (!isPlaying || currentLesson?.type !== 'video') return undefined;
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => {
        if (prev >= (currentLesson.durationSec || 600)) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isPlaying, currentLesson]);

  const selectLesson = (lesson) => {
    setActiveLessonId(lesson.id);
    setElapsedSec(1);
    setIsPlaying(false);
    setQuizAnswerIdx(null);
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

  const progressPct =
    currentLesson?.durationSec > 0
      ? Math.min(100, Math.round((elapsedSec / currentLesson.durationSec) * 100))
      : 0;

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
              <div className="relative w-full h-[380px] sm:h-[540px] lg:h-[660px] xl:h-[740px] overflow-hidden bg-[#111111] border border-[#2e2e2e] flex flex-col justify-between select-none">
                {/* Inner 16:9 Presentation Frame (matches clean slide + mentor framing) */}
                <div className="absolute inset-0 mx-auto max-w-[94%] bg-[#000000] overflow-hidden flex items-center">
                  {/* Subtle Brand Grid Backdrop */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 opacity-20"
                    style={{
                      backgroundImage:
                        'radial-gradient(circle at 22% 35%, rgba(255,97,0,0.45), transparent 55%), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(0deg, rgba(255,255,255,0.06) 1px, transparent 1px)',
                      backgroundSize: '100% 100%, 40px 40px, 40px 40px',
                    }}
                  />

                  {/* Left Lecture Slide Typography */}
                  <div className="relative z-10 flex-1 pl-6 sm:pl-12 lg:pl-16 pr-4 py-6 max-w-2xl">
                    <div className="inline-flex items-center gap-2 font-body text-[11px] font-bold uppercase tracking-wider text-[#ff6100] bg-[#ff6100]/15 border border-[#ff6100]/30 px-3 py-1 rounded-full">
                      <span>{day.dayLabel}</span>
                      <span>&bull;</span>
                      <span>Zinmatt Session</span>
                    </div>

                    <h2 className="font-heading font-bold text-xl sm:text-3xl lg:text-4xl text-[#ffffff] mt-4 leading-tight">
                      {currentLesson.title}
                    </h2>

                    <p className="hidden sm:block font-body text-xs sm:text-sm text-[#e5e5e5]/85 mt-3 max-w-lg leading-relaxed line-clamp-2">
                      {currentLesson.summary}
                    </p>
                  </div>

                  {/* Right Uncropped Mentor Visual */}
                  <div className="relative z-10 h-full flex items-center justify-end pr-4 sm:pr-8 lg:pr-12 pt-4 pb-10 shrink-0">
                    <img
                      src={day.coverImage}
                      alt={day.title}
                      className="h-full max-h-[540px] w-auto object-contain rounded-lg border border-[#ffffff]/15 shadow-2xl opacity-90"
                    />
                  </div>
                </div>

                {/* Top Spacer so vertical flex keeps controls centered */}
                <div className="relative z-20 h-6" />

                {/* Center Video Player Controls (Wide Spaced Like Reference) */}
                <div className="relative z-20 flex items-center justify-center gap-16 sm:gap-28 lg:gap-44 px-4">
                  <button
                    type="button"
                    onClick={() => setElapsedSec((prev) => Math.max(0, prev - 10))}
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
                      setElapsedSec((prev) =>
                        Math.min(currentLesson.durationSec || 600, prev + 10)
                      )
                    }
                    aria-label="Forward 10 seconds"
                    className="relative w-11 h-11 rounded-full bg-[#000000]/55 hover:bg-[#ff6100] text-[#ffffff] flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <RotateCw className="w-6 h-6" />
                    <span className="absolute text-[9px] font-body font-bold mt-0.5">10</span>
                  </button>
                </div>

                {/* Bottom Player Control Bar (Matches Reference Bar Layout in Strict Palette) */}
                <div className="relative z-20 bg-[#000000]/80 border-t border-[#ffffff]/15 px-3 sm:px-4 pt-1.5 pb-2">
                  <div
                    onClick={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
                      setElapsedSec(Math.round(ratio * (currentLesson.durationSec || 600)));
                    }}
                    className="w-full h-1 bg-[#ffffff]/25 rounded-full overflow-hidden mb-2 cursor-pointer"
                  >
                    <div
                      className="h-full bg-[#ff6100] transition-all duration-300"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between gap-4 text-xs font-body text-[#ffffff]">
                    <span className="font-mono tracking-tight">
                      {formatSeconds(elapsedSec)} / {formatSeconds(currentLesson.durationSec || 600)}
                    </span>

                    <div className="flex items-center gap-3 text-[#ffffff]/90">
                      <Volume2 className="w-4 h-4 shrink-0" />
                      <div className="hidden sm:flex items-center w-14 h-1 bg-[#ffffff]/30 rounded-full overflow-hidden">
                        <div className="w-3/4 h-full bg-[#ff6100]" />
                      </div>
                      <Settings className="w-4 h-4 shrink-0" />
                      <Maximize2 className="w-3.5 h-3.5 shrink-0" />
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
