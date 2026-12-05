import { useCallback, useEffect, useLayoutEffect, useMemo, useState } from 'react';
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
  DEFAULT_HOMEPAGE_CONTENT,
  normalizeHomepageContent,
} from './data/homepageDefaults';
import {
  COURSES_API_BASE,
  HOMEPAGE_API_BASE,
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
import AdminDashboard from './pages/AdminDashboard';

const resolveDayFromSlug = (rawSlug, coursesList = programDays) => {
  const list = coursesList.length > 0 ? coursesList : programDays;
  const clean = String(rawSlug || '').trim();
  const slug = clean.startsWith('day-') ? clean : `day-${clean}`;
  return list.find((day) => day.id === slug) || list[0];
};

function CourseDetailRoute({ courses, ...props }) {
  const { daySlug } = useParams();
  const day = resolveDayFromSlug(daySlug, courses);
  return <CourseDetail key={day.id} day={day} courses={courses} {...props} />;
}

function CoursePreviewRoute({
  courses,
  onNavigate,
  purchasedDayIds,
  onOpenLogin,
  onEnroll,
}) {
  const { daySlug } = useParams();
  const day = resolveDayFromSlug(daySlug, courses);
  const isOwned = purchasedDayIds.includes(day.id);

  return (
    <CoursePreview
      key={isOwned ? 'owned' : 'locked'}
      day={day}
      courses={courses}
      purchasedDayIds={purchasedDayIds}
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
  const [courses, setCourses] = useState(programDays);
  const [homepageContent, setHomepageContent] = useState(DEFAULT_HOMEPAGE_CONTENT);
  const [cartItems, setCartItems] = useState([]);
  const [modalState, setModalState] = useState(null);

  const fetchPublicHomepage = useCallback(async () => {
    try {
      const res = await fetch(HOMEPAGE_API_BASE);
      if (!res.ok) return;
      const data = await res.json().catch(() => ({}));
      if (data?.homepage) {
        setHomepageContent(normalizeHomepageContent(data.homepage));
      }
    } catch {
      // Keep fallback DEFAULT_HOMEPAGE_CONTENT if backend is offline
    }
  }, []);

  const fetchPublicCourses = useCallback(async () => {
    try {
      const res = await fetch(COURSES_API_BASE);
      if (!res.ok) return;
      const data = await res.json().catch(() => ({}));
      if (Array.isArray(data.courses) && data.courses.length > 0) {
        setCourses(
          data.courses.map((item) => ({
            ...item,
            coverImage: item.imageUrl || item.coverImage || '',
            imageUrl: item.imageUrl || item.coverImage || '',
            videoUrl: item.videoUrl || '',
          }))
        );
      }
    } catch {
      // Keep fallback coursesData if backend is offline
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch(COURSES_API_BASE)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && Array.isArray(data?.courses) && data.courses.length > 0) {
          setCourses(
            data.courses.map((item) => ({
              ...item,
              coverImage: item.imageUrl || item.coverImage || '',
              imageUrl: item.imageUrl || item.coverImage || '',
              videoUrl: item.videoUrl || '',
            }))
          );
        }
      })
      .catch(() => {});

    fetch(HOMEPAGE_API_BASE)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data?.homepage) {
          setHomepageContent(normalizeHomepageContent(data.homepage));
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  // Course ownership is strictly tied to the currently authenticated user session
  const effectivePurchasedDayIds = useMemo(() => {
    if (!isAuthenticated || !user) return [];
    const slugSet = new Set(toDaySlugs(user));
    if (user.hasFullBundle) {
      for (const item of courses) {
        if (item?.id) {
          slugSet.add(String(item.id));
        }
      }
    }
    return Array.from(slugSet);
  }, [isAuthenticated, user, courses]);

  const hasFullBundleAccess = Boolean(
    isAuthenticated &&
      (user?.hasFullBundle ||
        (courses.length > 0 &&
          courses.every((item) => effectivePurchasedDayIds.includes(item.id))))
  );

  const visibleCartItems = useMemo(
    () => (isAuthenticated ? cartItems : []),
    [isAuthenticated, cartItems]
  );

  const filteredDays = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return courses;

    return courses.filter(
      (day) =>
        day.title.toLowerCase().includes(query) ||
        day.dayLabel.toLowerCase().includes(query) ||
        day.mentor.toLowerCase().includes(query) ||
        day.description.toLowerCase().includes(query) ||
        (day.topics || []).some((topic) => topic.toLowerCase().includes(query))
    );
  }, [searchQuery, courses]);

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

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [location.pathname]);

  const handleNavigate = (target) => {
    if (
      target === '/' ||
      target === '/courses' ||
      target === '/admin' ||
      target === '/login' ||
      target === '/register' ||
      target.startsWith('/courses/') ||
      target.startsWith('/preview/')
    ) {
      setModalState(null);
      navigate(target);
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
        isBundle: true,
        mode: '9-Day Practical Program • All Modules Included',
      },
    ]);
    setModalState({ type: 'cart' });
  };

  const openDayInCart = (day) => {
    setCartItems((prev) => {
      const nonBundleItems = prev.filter(
        (existing) => existing.id !== fullProgramDetails.id && !existing.isBundle
      );
      if (nonBundleItems.some((existing) => existing.id === day.id)) {
        return nonBundleItems;
      }
      return [
        ...nonBundleItems,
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
    if (hasFullBundleAccess) {
      setModalState(null);
      handleOpenPreview(courses[0] || { id: 'day-1' });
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
    if (
      day?.id &&
      (hasFullBundleAccess || effectivePurchasedDayIds.includes(day.id))
    ) {
      setModalState(null);
      handleOpenPreview(day);
      return;
    }
    openDayInCart(day);
  };

  const handleAuthSuccess = (authedUser) => {
    if (authedUser?.role === 'admin') {
      clearPendingEnrollTarget();
      setModalState(null);
      navigate('/admin');
      return;
    }

    const target = pendingEnrollTarget;
    clearPendingEnrollTarget();
    if (!target || !authedUser) return;

    const ownedSlugs = toDaySlugs(authedUser);
    const ownsFull =
      Boolean(authedUser.hasFullBundle) ||
      (courses.length > 0 && courses.every((item) => ownedSlugs.includes(item.id)));

    if (target.type === 'bundle') {
      if (ownsFull) {
        setModalState(null);
        handleNavigate('/preview/day-1');
        return;
      }
      openProgramInCart();
      return;
    }

    if (target.type === 'day' && target.day?.id) {
      if (ownsFull || ownedSlugs.includes(target.day.id)) {
        setModalState(null);
        handleNavigate(`/preview/${target.day.id}`);
        return;
      }
      openDayInCart(target.day);
    }
  };

  const handleAfterLogout = () => {
    setCartItems([]);
    setModalState(null);
  };

  const isAdminRoute = location.pathname.startsWith('/admin');
  const navCurrentPath = location.pathname.startsWith('/courses')
    ? '/courses'
    : isAdminRoute
      ? '/admin'
      : '/';

  return (
    <div className="min-h-screen w-full overflow-x-clip flex flex-col bg-white text-black font-body">
      {!isAdminRoute && (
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
      )}

      <Routes>
        <Route
          path="/"
          element={
            <Home
              courses={courses}
              homepageContent={homepageContent}
              filteredDays={filteredDays}
              totalDaysCount={courses.length}
              searchQuery={searchQuery}
              onClearSearch={() => setSearchQuery('')}
              isProgramInCart={isProgramInCart}
              hasFullBundle={hasFullBundleAccess}
              purchasedDayIds={effectivePurchasedDayIds}
              onOpenModal={setModalState}
              onSelectProgram={handleSelectProgram}
              onSelectDayForCart={handleSelectDayForCart}
              onViewDayDetails={handleViewDayDetails}
              onOpenPreview={handleOpenPreview}
              onScrollToSection={handleScrollToSection}
              onNavigate={handleNavigate}
            />
          }
        />
        <Route
          path="/courses"
          element={
            <Courses
              courses={courses}
              searchQuery={searchQuery}
              onClearSearch={() => setSearchQuery('')}
              isProgramInCart={isProgramInCart}
              hasFullBundle={hasFullBundleAccess}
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
              courses={courses}
              isProgramInCart={isProgramInCart}
              hasFullBundle={hasFullBundleAccess}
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
              courses={courses}
              isProgramInCart={isProgramInCart}
              hasFullBundle={hasFullBundleAccess}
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
              courses={courses}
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
        <Route
          path="/admin"
          element={
            <AdminDashboard
              onCoursesUpdated={fetchPublicCourses}
              onHomepageUpdated={fetchPublicHomepage}
            />
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {modalState && (
        <InlineModal
          key={`${modalState.type}-${modalState.day?.id || modalState.title || 'modal'}`}
          modalState={modalState}
          courses={courses}
          hasFullBundle={hasFullBundleAccess}
          purchasedDayIds={effectivePurchasedDayIds}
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

      {!isAdminRoute && (
        <Footer
          courses={courses}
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
      )}
    </div>
  );
}
