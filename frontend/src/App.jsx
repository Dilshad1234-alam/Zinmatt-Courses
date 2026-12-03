import { useMemo, useState } from 'react';
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
} from 'react-router-dom';
import { fullProgramDetails, programDays } from './data/coursesData';
import { toDaySlugs, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AuthModal from './components/AuthModal';
import Home, { InlineModal } from './pages/Home';
import Courses from './pages/Courses';
import CourseDetail from './pages/CourseDetail';
import CoursePreview from './pages/CoursePreview';
import Login from './pages/Login';
import Register from './pages/Register';

const resolveDayFromSlug = (rawSlug) => {
  const clean = String(rawSlug || '').trim();
  const slug = clean.startsWith('day-') ? clean : `day-${clean}`;
  return programDays.find((day) => day.id === slug) || programDays[0];
};

function CourseDetailRoute(props) {
  const { daySlug } = useParams();
  const day = resolveDayFromSlug(daySlug);
  return <CourseDetail key={day.id} day={day} {...props} />;
}

function CoursePreviewRoute({
  onNavigate,
  purchasedDayIds,
  onOpenLogin,
  onEnroll,
}) {
  const { daySlug } = useParams();
  const day = resolveDayFromSlug(daySlug);
  const isOwned = purchasedDayIds.includes(day.id);

  return (
    <CoursePreview
      key={`${day.id}-${isOwned ? 'owned' : 'locked'}`}
      day={day}
      onNavigate={onNavigate}
      isOwned={isOwned}
      onOpenLogin={onOpenLogin}
      onEnroll={onEnroll}
    />
  );
}

export default function App() {
  const {
    user,
    token,
    isAuthenticated,
    refreshMe,
    openAuthModal,
    pendingEnrollTarget,
    setPendingEnrollTarget,
    clearPendingEnrollTarget,
  } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [cartItems, setCartItems] = useState([]);
  const [modalState, setModalState] = useState(null);

  // Course ownership is strictly tied to the currently authenticated user session
  const effectivePurchasedDayIds = useMemo(
    () => (isAuthenticated ? toDaySlugs(user) : []),
    [isAuthenticated, user]
  );

  const visibleCartItems = useMemo(
    () => (isAuthenticated ? cartItems : []),
    [isAuthenticated, cartItems]
  );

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

  const isProgramInCart = visibleCartItems.some((item) => item.id === fullProgramDetails.id);

  const handleScrollToSection = (sectionId) => {
    if (location.pathname !== '/') {
      navigate('/');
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
      target === '/' ||
      target === '/courses' ||
      target === '/login' ||
      target === '/register' ||
      target.startsWith('/courses/') ||
      target.startsWith('/preview/')
    ) {
      navigate(target);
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

    if (!isAuthenticated) {
      setPendingEnrollTarget({ type: 'day', day });
      openAuthModal('login');
      return;
    }

    if (!effectivePurchasedDayIds.includes(slug)) {
      handleNavigate(`/courses/${slug}`);
      return;
    }

    handleNavigate(`/preview/${slug}`);
  };

  const handlePurchaseSuccess = () => {
    if (token) {
      refreshMe(token);
    }
  };

  const handleRemoveFromCart = (itemId) => {
    setCartItems((prev) => prev.filter((item) => item.id !== itemId));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  const openProgramInCart = () => {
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

  const openDayInCart = (day) => {
    setCartItems((prev) => {
      if (prev.some((existing) => existing.id === day.id)) {
        return prev;
      }
      return [
        ...prev,
        {
          id: day.id,
          title: day.title,
          price: day.price ?? 199,
          mode: `${day.dayLabel} Session • Mentor: ${day.mentor}`,
        },
      ];
    });
    setModalState({ type: 'cart' });
  };

  const handleSelectProgram = () => {
    if (!isAuthenticated) {
      setPendingEnrollTarget({ type: 'bundle' });
      openAuthModal('login');
      return;
    }
    openProgramInCart();
  };

  const handleSelectDayForCart = (day) => {
    if (!isAuthenticated) {
      setPendingEnrollTarget({ type: 'day', day });
      openAuthModal('login');
      return;
    }
    openDayInCart(day);
  };

  const handleAuthSuccess = (authedUser) => {
    const target = pendingEnrollTarget;
    clearPendingEnrollTarget();
    if (!target || !authedUser) return;

    const ownedSlugs = toDaySlugs(authedUser);
    if (target.type === 'bundle') {
      if (ownedSlugs.length < programDays.length) {
        openProgramInCart();
      }
      return;
    }

    if (target.type === 'day' && target.day?.id && !ownedSlugs.includes(target.day.id)) {
      openDayInCart(target.day);
    }
  };

  const handleAfterLogout = () => {
    setCartItems([]);
    setModalState(null);
  };

  const navCurrentPath = location.pathname.startsWith('/courses') ? '/courses' : '/';

  return (
    <div className="min-h-screen w-full overflow-x-clip flex flex-col bg-white text-black font-body">
      <Navbar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        cartCount={visibleCartItems.length}
        onOpenCart={() => {
          if (!isAuthenticated) {
            openAuthModal('login');
            return;
          }
          setModalState({ type: 'cart' });
        }}
        onOpenLogin={() => openAuthModal('login')}
        onNavigate={handleNavigate}
        currentPath={navCurrentPath}
        authUser={user}
      />

      <Routes>
        <Route
          path="/"
          element={
            <Home
              filteredDays={filteredDays}
              totalDaysCount={programDays.length}
              searchQuery={searchQuery}
              onClearSearch={() => setSearchQuery('')}
              isProgramInCart={isProgramInCart}
              purchasedDayIds={effectivePurchasedDayIds}
              onOpenModal={setModalState}
              onSelectProgram={handleSelectProgram}
              onSelectDayForCart={handleSelectDayForCart}
              onViewDayDetails={handleViewDayDetails}
              onOpenPreview={handleOpenPreview}
              onScrollToSection={handleScrollToSection}
            />
          }
        />
        <Route
          path="/courses"
          element={
            <Courses
              searchQuery={searchQuery}
              onClearSearch={() => setSearchQuery('')}
              isProgramInCart={isProgramInCart}
              purchasedDayIds={effectivePurchasedDayIds}
              onSelectProgram={handleSelectProgram}
              onSelectDayForCart={handleSelectDayForCart}
              onViewDayDetails={handleViewDayDetails}
              onOpenPreview={handleOpenPreview}
            />
          }
        />
        <Route
          path="/courses/day/:daySlug"
          element={
            <CourseDetailRoute
              isProgramInCart={isProgramInCart}
              purchasedDayIds={effectivePurchasedDayIds}
              onSelectDayForCart={handleSelectDayForCart}
              onSelectProgram={handleSelectProgram}
              onNavigate={handleNavigate}
              onViewDayDetails={handleViewDayDetails}
              onOpenPreview={handleOpenPreview}
            />
          }
        />
        <Route
          path="/courses/:daySlug"
          element={
            <CourseDetailRoute
              isProgramInCart={isProgramInCart}
              purchasedDayIds={effectivePurchasedDayIds}
              onSelectDayForCart={handleSelectDayForCart}
              onSelectProgram={handleSelectProgram}
              onNavigate={handleNavigate}
              onViewDayDetails={handleViewDayDetails}
              onOpenPreview={handleOpenPreview}
            />
          }
        />
        <Route
          path="/preview/:daySlug"
          element={
            <CoursePreviewRoute
              onNavigate={handleNavigate}
              purchasedDayIds={effectivePurchasedDayIds}
              onOpenLogin={() => openAuthModal('login')}
              onEnroll={(day) =>
                handleSelectDayForCart({
                  id: day.id,
                  dayLabel: day.dayLabel,
                  title: day.title,
                  mentor: day.mentor,
                  price: day.price ?? 199,
                })
              }
            />
          }
        />
        <Route
          path="/login"
          element={<Login onAuthSuccess={handleAuthSuccess} onAfterLogout={handleAfterLogout} />}
        />
        <Route path="/register" element={<Register onAuthSuccess={handleAuthSuccess} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {modalState && (
        <InlineModal
          key={`${modalState.type}-${modalState.day?.id || modalState.title || 'modal'}`}
          modalState={modalState}
          onClose={() => setModalState(null)}
          cartItems={visibleCartItems}
          onRemoveFromCart={handleRemoveFromCart}
          onClearCart={handleClearCart}
          onSelectProgram={handleSelectProgram}
          onSelectDayForCart={handleSelectDayForCart}
          onPurchaseSuccess={handlePurchaseSuccess}
          onOpenPreview={handleOpenPreview}
        />
      )}

      <AuthModal onAuthSuccess={handleAuthSuccess} onAfterLogout={handleAfterLogout} />

      <Footer
        onSelectDay={handleViewDayDetails}
        onOpenLogin={() => openAuthModal('login')}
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
