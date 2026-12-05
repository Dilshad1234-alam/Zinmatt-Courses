import { useMemo, useState } from 'react';
import {
  Check,
  PlayCircle,
  SearchX,
  UserCheck,
} from 'lucide-react';
import { programDays } from '../data/coursesData';
import { ProgramShowcaseSection } from './Home';

function CatalogCoverVisual({ day }) {
  const imageSrc = day.imageUrl || day.coverImage || '';
  const [failedSrc, setFailedSrc] = useState(null);
  const failed = !imageSrc || failedSrc === imageSrc;

  if (failed) {
    return (
      <div className="w-full h-full bg-[#000000] text-[#ffffff] p-4 flex flex-col justify-between select-none">
        <div className="flex items-center justify-between gap-2">
          <span className="bg-[#ff6100] text-[#ffffff] font-body text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full">
            {day.dayLabel}
          </span>
          <span className="font-body text-[11px] font-semibold text-[#e5e5e5] truncate">
            {day.mentor}
          </span>
        </div>
        <p className="font-heading font-bold text-sm text-[#ffffff] leading-snug line-clamp-2">
          {day.title}
        </p>
      </div>
    );
  }

  return (
    <img
      src={imageSrc}
      alt={day.title}
      loading="lazy"
      decoding="async"
      onError={() => setFailedSrc(imageSrc)}
      className="w-full h-full object-cover object-top scale-[1.018] origin-top block"
    />
  );
}

export default function Courses({
  courses = programDays,
  searchQuery,
  onClearSearch,
  isProgramInCart,
  hasFullBundle = false,
  purchasedDayIds = [],
  onSelectProgram,
  onSelectDayForCart,
  onViewDayDetails,
  onOpenPreview,
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const activeCourses = useMemo(
    () => (courses.length > 0 ? courses : programDays),
    [courses]
  );

  const filteredDays = useMemo(() => {
    if (!normalizedQuery) return activeCourses;
    return activeCourses.filter(
      (day) =>
        day.title.toLowerCase().includes(normalizedQuery) ||
        day.dayLabel.toLowerCase().includes(normalizedQuery) ||
        day.mentor.toLowerCase().includes(normalizedQuery) ||
        (day.topics || []).some((topic) => topic.toLowerCase().includes(normalizedQuery))
    );
  }, [normalizedQuery, activeCourses]);

  return (
    <main className="flex-1 bg-[#ffffff]">
      {/* Top Interactive Program Showcase (Without Top Header) */}
      <ProgramShowcaseSection
        courses={activeCourses}
        activeIndex={activeIndex}
        setActiveIndex={setActiveIndex}
        isProgramInCart={isProgramInCart}
        hasFullBundle={
          Boolean(hasFullBundle) ||
          (activeCourses.length > 0 &&
            activeCourses.every((item) => purchasedDayIds.includes(item.id)))
        }
        onSelectProgram={onSelectProgram}
        onOpenPreview={onOpenPreview}
        onViewDayDetails={onViewDayDetails}
        showHeader={false}
      />

      {/* Strictly the 9 Day Cards Schedule (Day 1 to Day 9) */}
      <section className="max-w-6xl mx-auto px-6 sm:px-10 lg:px-16 py-8 sm:py-10">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-3">
            <h1 className="font-heading font-bold text-xl sm:text-2xl text-[#000000] tracking-tight">
              9-Day Program <span className="text-[#ff6100]">Schedule</span>
            </h1>
            <span className="font-body text-xs font-bold bg-[#f8f8f8] border border-[#e5e5e5] text-[#000000] px-2.5 py-0.5 rounded-full">
              {filteredDays.length}
            </span>
          </div>

          {normalizedQuery !== '' && (
            <button
              type="button"
              onClick={() => onClearSearch?.()}
              className="font-body text-xs font-semibold bg-[#000000] hover:bg-[#ff6100] text-[#ffffff] px-3.5 py-1.5 rounded-lg transition-colors cursor-pointer"
            >
              Clear Search
            </button>
          )}
        </div>

        {filteredDays.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredDays.map((day) => {
              const coursePrice = day.price ?? 199;
              const dayPayload = { ...day, price: coursePrice };
              const idxInCourses = activeCourses.findIndex((c) => c.id === day.id);
              return (
                <article
                  key={day.id}
                  className="bg-[#ffffff] border border-[#e5e5e5] rounded-2xl overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        onViewDayDetails?.(dayPayload);
                      }}
                      className="relative block w-full aspect-[1339/1150] overflow-hidden rounded-t-2xl rounded-b-none bg-[#000000] p-0 m-0 border-0 cursor-pointer focus:outline-none text-left"
                      aria-label={`View details for ${day.title}`}
                    >
                      <CatalogCoverVisual day={day} />
                    </button>

                    <div className="p-4 sm:p-5">
                      <div className="flex items-center justify-between gap-2 font-body">
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#525252] truncate">
                          <UserCheck className="w-3.5 h-3.5 text-[#ff6100] shrink-0" />
                          <span className="truncate">
                            Mentor: <strong className="text-[#000000]">{day.mentor}</strong>
                          </span>
                        </span>
                        <span className="text-sm font-extrabold text-[#ff6100] shrink-0">
                          ₹{coursePrice}
                        </span>
                      </div>

                      <h3 className="font-heading font-bold text-base sm:text-lg text-[#000000] leading-snug mt-1.5">
                        <a
                          href={`/courses/${day.id}`}
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            onViewDayDetails?.(dayPayload);
                          }}
                          className="text-left text-[#000000] cursor-pointer"
                        >
                          {day.title}
                        </a>
                      </h3>

                      <p className="font-body text-[11px] font-semibold uppercase tracking-wider text-[#525252] mt-2">
                        {(day.topics || []).length} Practical Topics
                      </p>
                      <ul className="mt-1.5 pt-1.5 border-t border-[#e5e5e5] space-y-1">
                        {day.topics.map((topic) => (
                          <li key={topic} className="flex items-start gap-2">
                            <span className="mt-0.5 w-3.5 h-3.5 rounded-full bg-[#ff6100]/10 text-[#ff6100] flex items-center justify-center shrink-0">
                              <Check className="w-2.5 h-2.5 stroke-[2.75]" />
                            </span>
                            <span className="font-body text-xs text-[#111111] leading-snug">
                              {topic}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="px-4 sm:px-5 pb-4 pt-3 border-t border-[#e5e5e5] flex items-center justify-between gap-2">
                    <a
                      href={`/courses/${day.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        onViewDayDetails?.(dayPayload);
                      }}
                      className="font-body text-xs sm:text-sm font-semibold text-[#525252] hover:text-[#000000] cursor-pointer"
                    >
                      View Details
                    </a>

                    {purchasedDayIds.includes(day.id) ? (
                      <button
                        type="button"
                        onClick={() => {
                          if (idxInCourses >= 0) setActiveIndex(idxInCourses);
                          onOpenPreview?.(dayPayload);
                        }}
                        className="font-body text-xs sm:text-sm font-bold bg-[#000000] hover:bg-[#ff6100] text-[#ffffff] px-4 py-2 rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1.5"
                      >
                        <PlayCircle className="w-3.5 h-3.5" />
                        <span>Watch</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          if (idxInCourses >= 0) setActiveIndex(idxInCourses);
                          onSelectDayForCart(dayPayload);
                        }}
                        className="font-body text-xs sm:text-sm font-bold bg-[#ff6100] hover:bg-[#000000] text-[#ffffff] px-4 py-2 rounded-lg transition-colors cursor-pointer"
                      >
                        Enroll - ₹{coursePrice}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="bg-[#f8f8f8] border border-[#e5e5e5] rounded-2xl p-10 text-center max-w-lg mx-auto">
            <div className="w-12 h-12 rounded-full bg-[#ff6100]/10 text-[#ff6100] flex items-center justify-center mx-auto mb-4">
              <SearchX className="w-6 h-6" />
            </div>
            <h2 className="font-heading font-bold text-xl text-[#000000]">
              No matching program days found
            </h2>
            <p className="font-body text-sm text-[#525252] mt-2">
              Clear your search filter to see all 9 courses.
            </p>
            <button
              type="button"
              onClick={() => onClearSearch?.()}
              className="mt-5 font-body text-sm font-semibold bg-[#ff6100] hover:bg-[#000000] text-[#ffffff] px-5 py-2.5 rounded-lg transition-colors cursor-pointer"
            >
              Show All 9 Days
            </button>
          </div>
        )}
      </section>
    </main>
  );
}
