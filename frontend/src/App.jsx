import { useEffect, useMemo, useState } from 'react';
import { fullProgramDetails, programDays } from './data/coursesData';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home, { InlineModal } from './pages/Home';
import Courses from './pages/Courses';
import CourseDetail from './pages/CourseDetail';
import CoursePreview from './pages/CoursePreview';

const PURCHASED_DAYS_KEY = 'zinmatt_purchased_days';
const LEARNER_EMAIL_KEY = 'zinmatt_learner_email';

const normalizePath = (pathname) => {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/courses') return '/courses';
  if (clean.startsWith('/preview/')) {
    const rest = clean.slice('/preview/'.length);
    const slug = rest.startsWith('day-') ? rest : `day-${rest}`;
    if (programDays.some((day) => day.id === slug)) {
      return `/preview/${slug}`;
    }
    return '/courses';
  }
  if (clean.startsWith('/courses/')) {
    const rest = clean.slice('/courses/'.length);
    const slug = rest.startsWith('day/')
      ? rest.slice('day/'.length).startsWith('day-')
        ? rest.slice('day/'.length)
        : `day-${rest.slice('day/'.length)}`
      : rest.startsWith('day-')
        ? rest
        : `day-${rest}`;
    if (programDays.some((day) => day.id === slug)) {
      return `/courses/${slug}`;
    }
    return '/courses';
  }
  return '/';
};

export default function App() {
  const [currentPath, setCurrentPath] = useState(() => normalizePath(window.location.pathname));
  const [searchQuery, setSearchQuery] = useState('');
  const [cartItems, setCartItems] = useState([]);
  const [modalState, setModalState] = useState(null);
  const [purchasedDayIds, setPurchasedDayIds] = useState(() => {
    try {
      const saved = window.localStorage.getItem(PURCHASED_DAYS_KEY);
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const filteredDays = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return programDays;

    return programDays.filter(
      (day) =>
        day.title.toLowerCase().includes(query) ||
        day.dayLabel.toLowerCase().includes(query) ||
        day.mentor.toLowerCase().includes(query) ||
        day.description.toLowerCase().includes(query) ||
        day.topics.some((topic) => topic.toLowerCase().includes(query))
    );
  }, [searchQuery]);

  const isProgramInCart = cartItems.some((item) => item.id === fullProgramDetails.id);

  const handleScrollToSection = (sectionId) => {
    if (currentPath !== '/') {
      window.history.pushState({}, '', '/');
      setCurrentPath('/');
      window.setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
      return;
    }

    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleNavigate = (target) => {
    if (
      target === '/courses' ||
      target === '/' ||
      target.startsWith('/courses/') ||
      target.startsWith('/preview/')
    ) {
      const nextPath = normalizePath(target);
      if (window.location.pathname !== nextPath) {
        window.history.pushState({}, '', nextPath);
      }
      setCurrentPath(nextPath);
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      return;
    }
    handleScrollToSection(target);
  };

  const handleViewDayDetails = (day) => {
    if (!day?.id) return;
    const slug = String(day.id).startsWith('day-') ? day.id : `day-${day.id}`;
    handleNavigate(`/courses/${slug}`);
  };

  const handleOpenPreview = (day) => {
    if (!day?.id) return;
    const slug = String(day.id).startsWith('day-') ? day.id : `day-${day.id}`;
    handleNavigate(`/preview/${slug}`);
  };

  const handlePurchaseSuccess = (newDayIds, learnerEmail) => {
    setPurchasedDayIds((prev) => {
      const merged = Array.from(new Set([...prev, ...(newDayIds || [])]));
      try {
        window.localStorage.setItem(PURCHASED_DAYS_KEY, JSON.stringify(merged));
        if (learnerEmail) {
          window.localStorage.setItem(LEARNER_EMAIL_KEY, learnerEmail);
        }
      } catch {
        // Ignore storage failures
      }
      return merged;
    });
  };

  const handleRemoveFromCart = (itemId) => {
    setCartItems((prev) => prev.filter((item) => item.id !== itemId));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  const handleSelectProgram = () => {
    setCartItems([
      {
        id: fullProgramDetails.id,
        title: fullProgramDetails.title,
        price: fullProgramDetails.price,
        mode: '9-Day Practical Program • All Modules Included',
      },
    ]);
    setModalState({ type: 'cart' });
  };

  const handleSelectDayForCart = (day) => {
    setCartItems((prev) => {
      if (prev.some((existing) => existing.id === day.id)) {
        return prev;
      }
      return [
        ...prev,
        {
          id: day.id,
          title: day.title,
          price: day.price,
          mode: `${day.dayLabel} Session • Mentor: ${day.mentor}`,
        },
      ];
    });
    setModalState({ type: 'cart' });
  };

  const activePreviewDay = currentPath.startsWith('/preview/')
    ? programDays.find((day) => `/preview/${day.id}` === currentPath) || programDays[0]
    : null;

  const activeDetailDay = currentPath.startsWith('/courses/')
    ? programDays.find((day) => `/courses/${day.id}` === currentPath) || programDays[0]
    : null;

  return (
    <div className="min-h-screen w-full overflow-x-clip flex flex-col bg-white text-black font-body">
      <Navbar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        cartCount={cartItems.length}
        onOpenCart={() => setModalState({ type: 'cart' })}
        onOpenLogin={() => setModalState({ type: 'login' })}
        onNavigate={handleNavigate}
        currentPath={currentPath === '/' ? '/' : '/courses'}
      />

      {activePreviewDay ? (
        <CoursePreview
          key={activePreviewDay.id}
          day={activePreviewDay}
          onNavigate={handleNavigate}
        />
      ) : activeDetailDay ? (
        <CourseDetail
          key={activeDetailDay.id}
          day={activeDetailDay}
          isProgramInCart={isProgramInCart}
          purchasedDayIds={purchasedDayIds}
          onSelectDayForCart={handleSelectDayForCart}
          onSelectProgram={handleSelectProgram}
          onNavigate={handleNavigate}
          onViewDayDetails={handleViewDayDetails}
          onOpenPreview={handleOpenPreview}
        />
      ) : currentPath === '/courses' ? (
        <Courses
          searchQuery={searchQuery}
          onClearSearch={() => setSearchQuery('')}
          isProgramInCart={isProgramInCart}
          purchasedDayIds={purchasedDayIds}
          onSelectProgram={handleSelectProgram}
          onSelectDayForCart={handleSelectDayForCart}
          onViewDayDetails={handleViewDayDetails}
          onOpenPreview={handleOpenPreview}
        />
      ) : (
        <Home
          filteredDays={filteredDays}
          totalDaysCount={programDays.length}
          searchQuery={searchQuery}
          onClearSearch={() => setSearchQuery('')}
          isProgramInCart={isProgramInCart}
          purchasedDayIds={purchasedDayIds}
          onOpenModal={setModalState}
          onSelectProgram={handleSelectProgram}
          onSelectDayForCart={handleSelectDayForCart}
          onViewDayDetails={handleViewDayDetails}
          onOpenPreview={handleOpenPreview}
          onScrollToSection={handleScrollToSection}
        />
      )}

      {modalState && (
        <InlineModal
          key={`${modalState.type}-${modalState.day?.id || modalState.title || 'modal'}`}
          modalState={modalState}
          onClose={() => setModalState(null)}
          cartItems={cartItems}
          onRemoveFromCart={handleRemoveFromCart}
          onClearCart={handleClearCart}
          onSelectProgram={handleSelectProgram}
          onSelectDayForCart={handleSelectDayForCart}
          onPurchaseSuccess={handlePurchaseSuccess}
          onOpenPreview={handleOpenPreview}
        />
      )}

      <Footer
        onSelectDay={handleViewDayDetails}
        onOpenLogin={() => setModalState({ type: 'login' })}
        onOpenCounseling={() =>
          setModalState({
            type: 'counseling',
            title: 'Contact Zinmatt Support',
          })
        }
        onOpenLegal={(title) => setModalState({ type: 'legal', title })}
        onNavigate={handleNavigate}
      />
    </div>
  );
}
