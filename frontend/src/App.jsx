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
import {
  LEARNER_EMAIL_KEY,
  PURCHASED_DAYS_KEY,
  toDaySlugs,
  useAuth,
} from './context/AuthContext';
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

function CoursePreviewRoute({ onNavigate }) {
  const { daySlug } = useParams();
  const day = resolveDayFromSlug(daySlug);
  return <CoursePreview key={day.id} day={day} onNavigate={onNavigate} />;
}

export default function App() {
  const { user, token, refreshMe, openAuthModal } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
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

  const effectivePurchasedDayIds = useMemo(
    () => Array.from(new Set([...purchasedDayIds, ...toDaySlugs(user)])),
    [purchasedDayIds, user]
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

  const isProgramInCart = cartItems.some((item) => item.id === fullProgramDetails.id);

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

  const navCurrentPath = location.pathname.startsWith('/courses') ? '/courses' : '/';

  return (
    <div className="min-h-screen w-full overflow-x-clip flex flex-col bg-white text-black font-body">
      <Navbar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        cartCount={cartItems.length}
        onOpenCart={() => setModalState({ type: 'cart' })}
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
          element={<CoursePreviewRoute onNavigate={handleNavigate} />}
        />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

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

      <AuthModal />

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
