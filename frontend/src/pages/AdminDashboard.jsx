import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  ChevronDown,
  Download,
  Edit3,
  IndianRupee,
  LayoutDashboard,
  LayoutTemplate,
  LogOut,
  Menu,
  Plus,
  Receipt,
  RefreshCw,
  Search,
  Shield,
  Ticket,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  ADMIN_API_BASE,
  AUTH_API_BASE,
  HOMEPAGE_API_BASE,
  formatRequestError,
  useAuth,
} from '../context/AuthContext';
import {
  CourseFormModal,
  DeleteCourseModal,
  DeleteEnrollmentModal,
  ManageAccessModal,
} from '../components/AdminModals';
import HomepageManager from '../components/HomepageManager';
import CouponsManager from '../components/CouponsManager';
import { CouponFormModal, DeleteCouponModal } from '../components/CouponModals';
import {
  DEFAULT_HOMEPAGE_CONTENT,
  normalizeHomepageContent,
} from '../data/homepageDefaults';
import {
  downloadEnrollmentsCsv,
  downloadStudentsCsv,
  formatMonthLabel,
  getCurrentMonthKey,
} from '../utils/csvExport';

const SIDEBAR_TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'courses', label: 'Courses Management', icon: BookOpen },
  { id: 'homepage', label: 'Homepage Management', icon: LayoutTemplate },
  { id: 'coupons', label: 'Coupons Management', icon: Ticket },
  { id: 'enrollments', label: 'Enrollments & Orders', icon: Receipt },
  { id: 'users', label: 'Students & Access', icon: Users },
];

const formatCurrency = (amount) =>
  `₹${Number(amount || 0).toLocaleString('en-IN')}`;

const formatDate = (value) => {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

export default function AdminDashboard({ onCoursesUpdated, onHomepageUpdated }) {
  const navigate = useNavigate();
  const { user, token, authLoading, logout, refreshMe, loginWithAuthResponse } = useAuth();

  const [verifying, setVerifying] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const [stats, setStats] = useState(() => {
    const initialMonth = getCurrentMonthKey();
    return {
      totalRevenue: 0,
      monthlyRevenue: 0,
      monthlyEnrollments: 0,
      selectedMonth: initialMonth,
      currentMonth: initialMonth,
      totalEnrollments: 0,
      totalUsers: 0,
      activeCourses: 9,
    };
  });
  const [monthlyBreakdown, setMonthlyBreakdown] = useState([]);
  const [selectedMonth, setSelectedMonth] = useState(() => getCurrentMonthKey());
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [exportingType, setExportingType] = useState('');
  const exportMenuRef = useRef(null);
  const [recentEnrollments, setRecentEnrollments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [homepage, setHomepage] = useState(DEFAULT_HOMEPAGE_CONTENT);
  const [homepageVersion, setHomepageVersion] = useState(0);
  const [enrollments, setEnrollments] = useState([]);
  const [users, setUsers] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [couponSummary, setCouponSummary] = useState({
    totalCoupons: 0,
    activeCoupons: 0,
    scheduledCount: 0,
    expiringSoonCount: 0,
    totalRedemptions: 0,
  });

  const [enrollmentSearch, setEnrollmentSearch] = useState('');
  const [enrollmentTypeFilter, setEnrollmentTypeFilter] = useState('');
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('');

  const enrollmentsReqRef = useRef({ seq: 0, controller: null });
  const usersReqRef = useRef({ seq: 0, controller: null });
  const enrollmentDebounceRef = useRef(null);
  const userDebounceRef = useRef(null);

  const [loadingTab, setLoadingTab] = useState(false);
  const [savingAction, setSavingAction] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [courseModalState, setCourseModalState] = useState(null);
  const [deletingCourse, setDeletingCourse] = useState(null);
  const [deletingEnrollment, setDeletingEnrollment] = useState(null);
  const [couponModalState, setCouponModalState] = useState(null);
  const [deletingCoupon, setDeletingCoupon] = useState(null);
  const [managingUser, setManagingUser] = useState(null);

  const availableDayNumbers = useMemo(
    () => courses.map((c) => c.dayNumber).filter((n) => Number.isInteger(n) && n >= 1),
    [courses]
  );

  const nextDayNumber = useMemo(() => {
    const maxDay = availableDayNumbers.reduce((max, n) => (n > max ? n : max), 0);
    return maxDay + 1;
  }, [availableDayNumbers]);

  const adminFetch = useCallback(
    async (path, options = {}) => {
      const res = await fetch(`${ADMIN_API_BASE}${path}`, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
          ...(options.headers || {}),
        },
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401 || res.status === 403) {
        const err = new Error(data.message || 'Access denied');
        err.status = res.status;
        throw err;
      }
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Admin request failed.');
      }
      return data;
    },
    [token]
  );

  // Strict frontend guard verified against backend /api/auth/me + /api/admin/stats
  useEffect(() => {
    if (authLoading) return undefined;

    let cancelled = false;
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 8000);

    const verifyAdminSession = async () => {
      if (!token) {
        if (!cancelled) setVerifying(false);
        navigate('/', { replace: true });
        return;
      }

      try {
        const meRes = await fetch(`${AUTH_API_BASE}/me`, {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        });
        if (!meRes.ok) {
          if (meRes.status === 401) logout();
          if (!cancelled) navigate('/', { replace: true });
          return;
        }
        const meData = await meRes.json().catch(() => ({}));
        if (!meData?.user || meData.user.role !== 'admin') {
          if (!cancelled) navigate('/', { replace: true });
          return;
        }

        const [statsData, coursesData, homepageData, couponsData] = await Promise.all([
          adminFetch('/stats', { signal: controller.signal }),
          adminFetch('/courses', { signal: controller.signal }),
          fetch(HOMEPAGE_API_BASE, { signal: controller.signal })
            .then((r) => (r.ok ? r.json() : null))
            .catch(() => null),
          adminFetch('/coupons', { signal: controller.signal }).catch(() => null),
        ]);
        if (cancelled) return;

        loginWithAuthResponse({ token, user: meData.user });
        setStats(statsData.stats);
        setMonthlyBreakdown(statsData.monthlyBreakdown || []);
        if (statsData.stats?.selectedMonth) {
          setSelectedMonth(statsData.stats.selectedMonth);
        }
        setRecentEnrollments(statsData.recentEnrollments || []);
        setCourses(coursesData.courses || []);
        if (homepageData?.homepage) {
          setHomepage(normalizeHomepageContent(homepageData.homepage));
          setHomepageVersion((v) => v + 1);
        }
        if (couponsData?.coupons) {
          setCoupons(couponsData.coupons);
          if (couponsData.summary) setCouponSummary(couponsData.summary);
        }
        setAuthorized(true);
      } catch (err) {
        if (cancelled) return;
        if (err.status === 401) {
          logout();
        }
        navigate('/', { replace: true });
      } finally {
        window.clearTimeout(timeoutId);
        if (!cancelled) {
          setVerifying(false);
        }
      }
    };

    verifyAdminSession();
    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [authLoading, token, navigate, logout, loginWithAuthResponse, adminFetch]);

  const loadOverview = useCallback(
    async (monthKey = selectedMonth) => {
      setLoadingTab(true);
      setError('');
      try {
        const query = monthKey ? `?month=${encodeURIComponent(monthKey)}` : '';
        const data = await adminFetch(`/stats${query}`);
        setStats(data.stats);
        setMonthlyBreakdown(data.monthlyBreakdown || []);
        setRecentEnrollments(data.recentEnrollments || []);
      } catch (err) {
        if (err.status === 401 || err.status === 403) {
          navigate('/', { replace: true });
          return;
        }
        setError(formatRequestError(err, 'Failed to load overview metrics.'));
      } finally {
        setLoadingTab(false);
      }
    },
    [adminFetch, navigate, selectedMonth]
  );

  useEffect(() => {
    if (!exportMenuOpen) return undefined;
    const handleOutsideClick = (event) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(event.target)) {
        setExportMenuOpen(false);
      }
    };
    document.addEventListener('pointerdown', handleOutsideClick);
    return () => document.removeEventListener('pointerdown', handleOutsideClick);
  }, [exportMenuOpen]);

  const monthOptions = useMemo(() => {
    const map = new Map();
    for (const item of monthlyBreakdown) {
      if (item?.month) {
        map.set(item.month, item);
      }
    }
    const fallbackMonth = stats.currentMonth || getCurrentMonthKey();
    if (!map.has(fallbackMonth)) {
      map.set(fallbackMonth, { month: fallbackMonth, revenue: 0, enrollments: 0 });
    }
    if (selectedMonth && !map.has(selectedMonth)) {
      map.set(selectedMonth, { month: selectedMonth, revenue: 0, enrollments: 0 });
    }
    return Array.from(map.values()).sort((a, b) => b.month.localeCompare(a.month));
  }, [monthlyBreakdown, stats.currentMonth, selectedMonth]);

  const activeMonthStats = useMemo(() => {
    const match = monthOptions.find((item) => item.month === selectedMonth);
    if (match) return match;
    return {
      month: selectedMonth,
      revenue: stats.monthlyRevenue || 0,
      enrollments: stats.monthlyEnrollments || 0,
    };
  }, [monthOptions, selectedMonth, stats.monthlyRevenue, stats.monthlyEnrollments]);

  const handleExportCsv = async (exportKind) => {
    setExportMenuOpen(false);
    setExportingType(exportKind);
    setError('');
    setNotice('');
    const currentKey = stats.currentMonth || getCurrentMonthKey();

    try {
      if (exportKind === 'students') {
        let studentRows = [];
        try {
          const data = await adminFetch('/export?type=students');
          studentRows = data.students || [];
        } catch (err) {
          if (err.status === 401 || err.status === 403) throw err;
          studentRows = users;
        }
        downloadStudentsCsv(studentRows, currentKey);
        setNotice(
          `Downloaded ${studentRows.length} student record${studentRows.length === 1 ? '' : 's'} to zinmatt-students-${currentKey}.csv.`
        );
        return;
      }

      const isMonthlyOnly = exportKind === 'monthly-enrollments';
      const targetMonth = isMonthlyOnly ? selectedMonth : currentKey;
      const endpoint = isMonthlyOnly
        ? `/export?type=enrollments&month=${encodeURIComponent(selectedMonth)}`
        : '/export?type=enrollments';

      let enrollmentRows = [];
      try {
        const data = await adminFetch(endpoint);
        enrollmentRows = data.enrollments || [];
      } catch (err) {
        if (err.status === 401 || err.status === 403) throw err;
        const fallback = enrollments.length > 0 ? enrollments : recentEnrollments;
        enrollmentRows = isMonthlyOnly
          ? fallback.filter((row) => {
              if (!row?.createdAt) return false;
              const d = new Date(row.createdAt);
              const istKey = new Intl.DateTimeFormat('en-CA', {
                timeZone: 'Asia/Kolkata',
                year: 'numeric',
                month: '2-digit',
              })
                .format(d)
                .slice(0, 7);
              return istKey === selectedMonth;
            })
          : fallback;
      }

      downloadEnrollmentsCsv(enrollmentRows, targetMonth);
      setNotice(
        `Downloaded ${enrollmentRows.length} enrollment record${enrollmentRows.length === 1 ? '' : 's'} to zinmatt-enrollments-${targetMonth}.csv.`
      );
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        navigate('/', { replace: true });
        return;
      }
      setError(formatRequestError(err, 'Unable to export CSV file.'));
    } finally {
      setExportingType('');
    }
  };

  const loadCourses = useCallback(async () => {
    setLoadingTab(true);
    setError('');
    try {
      const data = await adminFetch('/courses');
      setCourses(data.courses || []);
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        navigate('/', { replace: true });
        return;
      }
      setError(formatRequestError(err, 'Failed to load courses.'));
    } finally {
      setLoadingTab(false);
    }
  }, [adminFetch, navigate]);

  useEffect(() => {
    const enrollReq = enrollmentsReqRef.current;
    const usersReq = usersReqRef.current;
    return () => {
      if (enrollmentDebounceRef.current) {
        window.clearTimeout(enrollmentDebounceRef.current);
      }
      if (userDebounceRef.current) {
        window.clearTimeout(userDebounceRef.current);
      }
      enrollReq.controller?.abort();
      usersReq.controller?.abort();
    };
  }, []);

  const loadEnrollments = useCallback(
    async (searchValue = enrollmentSearch, typeValue = enrollmentTypeFilter) => {
      enrollmentsReqRef.current.controller?.abort();
      const controller = new AbortController();
      const seq = enrollmentsReqRef.current.seq + 1;
      enrollmentsReqRef.current = { seq, controller };

      setLoadingTab(true);
      setError('');
      try {
        const params = new URLSearchParams();
        const trimmedSearch = String(searchValue || '').trim();
        if (trimmedSearch) params.set('search', trimmedSearch);
        if (typeValue) params.set('purchaseType', typeValue);
        const query = params.toString() ? `?${params.toString()}` : '';
        const data = await adminFetch(`/enrollments${query}`, {
          signal: controller.signal,
        });
        if (seq !== enrollmentsReqRef.current.seq) return;
        setEnrollments(data.enrollments || []);
      } catch (err) {
        if (err?.name === 'AbortError' || seq !== enrollmentsReqRef.current.seq) {
          return;
        }
        if (err.status === 401 || err.status === 403) {
          navigate('/', { replace: true });
          return;
        }
        setError(formatRequestError(err, 'Failed to load enrollments.'));
      } finally {
        if (seq === enrollmentsReqRef.current.seq) {
          setLoadingTab(false);
        }
      }
    },
    [adminFetch, enrollmentSearch, enrollmentTypeFilter, navigate]
  );

  const loadUsers = useCallback(
    async (searchValue = userSearch, roleValue = userRoleFilter) => {
      usersReqRef.current.controller?.abort();
      const controller = new AbortController();
      const seq = usersReqRef.current.seq + 1;
      usersReqRef.current = { seq, controller };

      setLoadingTab(true);
      setError('');
      try {
        const params = new URLSearchParams();
        const trimmedSearch = String(searchValue || '').trim();
        if (trimmedSearch) params.set('search', trimmedSearch);
        if (roleValue) params.set('role', roleValue);
        const query = params.toString() ? `?${params.toString()}` : '';
        const data = await adminFetch(`/users${query}`, {
          signal: controller.signal,
        });
        if (seq !== usersReqRef.current.seq) return;
        setUsers(data.users || []);
      } catch (err) {
        if (err?.name === 'AbortError' || seq !== usersReqRef.current.seq) {
          return;
        }
        if (err.status === 401 || err.status === 403) {
          navigate('/', { replace: true });
          return;
        }
        setError(formatRequestError(err, 'Failed to load users.'));
      } finally {
        if (seq === usersReqRef.current.seq) {
          setLoadingTab(false);
        }
      }
    },
    [adminFetch, userSearch, userRoleFilter, navigate]
  );

  const handleEnrollmentSearchChange = (nextValue) => {
    setEnrollmentSearch(nextValue);
    if (enrollmentDebounceRef.current) {
      window.clearTimeout(enrollmentDebounceRef.current);
      enrollmentDebounceRef.current = null;
    }
    if (!nextValue.trim()) {
      loadEnrollments('', enrollmentTypeFilter);
      return;
    }
    enrollmentDebounceRef.current = window.setTimeout(() => {
      loadEnrollments(nextValue, enrollmentTypeFilter);
    }, 250);
  };

  const handleClearEnrollmentSearch = () => {
    if (enrollmentDebounceRef.current) {
      window.clearTimeout(enrollmentDebounceRef.current);
      enrollmentDebounceRef.current = null;
    }
    setEnrollmentSearch('');
    loadEnrollments('', enrollmentTypeFilter);
  };

  const handleUserSearchChange = (nextValue) => {
    setUserSearch(nextValue);
    if (userDebounceRef.current) {
      window.clearTimeout(userDebounceRef.current);
      userDebounceRef.current = null;
    }
    if (!nextValue.trim()) {
      loadUsers('', userRoleFilter);
      return;
    }
    userDebounceRef.current = window.setTimeout(() => {
      loadUsers(nextValue, userRoleFilter);
    }, 250);
  };

  const handleClearUserSearch = () => {
    if (userDebounceRef.current) {
      window.clearTimeout(userDebounceRef.current);
      userDebounceRef.current = null;
    }
    setUserSearch('');
    loadUsers('', userRoleFilter);
  };

  const loadHomepage = useCallback(async () => {
    setLoadingTab(true);
    setError('');
    try {
      const res = await fetch(HOMEPAGE_API_BASE);
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to load homepage content.');
      }
      setHomepage(normalizeHomepageContent(data.homepage));
      setHomepageVersion((v) => v + 1);
    } catch (err) {
      setError(formatRequestError(err, 'Failed to load homepage content.'));
    } finally {
      setLoadingTab(false);
    }
  }, []);

  const loadCoupons = useCallback(async () => {
    setLoadingTab(true);
    setError('');
    try {
      const data = await adminFetch('/coupons');
      setCoupons(data.coupons || []);
      if (data.summary) setCouponSummary(data.summary);
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        navigate('/', { replace: true });
        return;
      }
      setError(formatRequestError(err, 'Failed to load coupons.'));
    } finally {
      setLoadingTab(false);
    }
  }, [adminFetch, navigate]);

  const handleSaveCoupon = async (couponId, payload) => {
    setSavingAction(true);
    setError('');
    setNotice('');
    try {
      const isEditing = Boolean(couponId);
      const data = await adminFetch(isEditing ? `/coupons/${couponId}` : '/coupons', {
        method: isEditing ? 'PATCH' : 'POST',
        body: JSON.stringify(payload),
      });
      setCouponModalState(null);
      setNotice(
        isEditing
          ? `Updated coupon "${data.coupon.code}" successfully.`
          : `Created coupon "${data.coupon.code}" successfully.`
      );
      await loadCoupons();
    } catch (err) {
      setError(formatRequestError(err, 'Unable to save coupon.'));
    } finally {
      setSavingAction(false);
    }
  };

  const handleToggleCouponActive = async (coupon) => {
    if (!coupon?.id) return;
    setSavingAction(true);
    setError('');
    setNotice('');
    try {
      const nextActive = !coupon.isActive;
      const data = await adminFetch(`/coupons/${coupon.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive: nextActive }),
      });
      setNotice(
        `Coupon "${data.coupon.code}" is now ${nextActive ? 'Active' : 'Paused'}.`
      );
      await loadCoupons();
    } catch (err) {
      setError(formatRequestError(err, 'Unable to update coupon status.'));
    } finally {
      setSavingAction(false);
    }
  };

  const handleDeleteCoupon = async (coupon) => {
    if (!coupon?.id) return;
    setSavingAction(true);
    setError('');
    setNotice('');
    try {
      const data = await adminFetch(`/coupons/${coupon.id}`, {
        method: 'DELETE',
      });
      setDeletingCoupon(null);
      setNotice(data.message || `Deleted coupon "${coupon.code}".`);
      await loadCoupons();
    } catch (err) {
      setError(formatRequestError(err, 'Unable to delete coupon.'));
    } finally {
      setSavingAction(false);
    }
  };

  const handleDeleteEnrollment = async (enrollment) => {
    if (!enrollment?.id) return;
    setSavingAction(true);
    setError('');
    setNotice('');
    try {
      const data = await adminFetch(`/enrollments/${enrollment.id}`, {
        method: 'DELETE',
      });
      setEnrollments((prev) => prev.filter((item) => item.id !== enrollment.id));
      setRecentEnrollments((prev) => prev.filter((item) => item.id !== enrollment.id));
      setDeletingEnrollment(null);
      setNotice(
        data.message || `Deleted order for "${enrollment.fullName}" successfully.`
      );
      loadOverview();
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        navigate('/', { replace: true });
        return;
      }
      setError(formatRequestError(err, 'Unable to delete enrollment record.'));
    } finally {
      setSavingAction(false);
    }
  };

  const handleSaveHomepageSection = async (payload, successMsg) => {
    setSavingAction(true);
    setError('');
    setNotice('');
    try {
      const res = await fetch(HOMEPAGE_API_BASE, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401 || res.status === 403) {
        navigate('/', { replace: true });
        return;
      }
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Unable to update homepage content.');
      }
      setHomepage(normalizeHomepageContent(data.homepage));
      setNotice(successMsg || 'Homepage content updated.');
      onHomepageUpdated?.();
    } catch (err) {
      setError(formatRequestError(err, 'Unable to update homepage content.'));
    } finally {
      setSavingAction(false);
    }
  };

  const switchTab = useCallback(
    (nextTab) => {
      setNotice('');
      setActiveTab(nextTab);
      if (nextTab === 'overview') loadOverview();
      else if (nextTab === 'courses') loadCourses();
      else if (nextTab === 'homepage') loadHomepage();
      else if (nextTab === 'coupons') loadCoupons();
      else if (nextTab === 'enrollments') loadEnrollments();
      else if (nextTab === 'users') loadUsers();
    },
    [loadOverview, loadCourses, loadHomepage, loadCoupons, loadEnrollments, loadUsers]
  );

  const handleSaveCourse = async (courseId, payload) => {
    setSavingAction(true);
    setError('');
    setNotice('');
    try {
      const isEditing = Boolean(courseId);
      const data = await adminFetch(isEditing ? `/courses/${courseId}` : '/courses', {
        method: isEditing ? 'PUT' : 'POST',
        body: JSON.stringify(payload),
      });
      setCourses((prev) => {
        const nextList = isEditing
          ? prev.map((item) => (item._id === courseId ? data.course : item))
          : [...prev, data.course];
        return nextList.sort((a, b) => (a.dayNumber || 0) - (b.dayNumber || 0));
      });
      setCourseModalState(null);
      setNotice(
        isEditing
          ? `Updated "${data.course.title}" successfully.`
          : `Created "${data.course.title}" successfully.`
      );
      loadOverview();
      onCoursesUpdated?.();
    } catch (err) {
      setError(formatRequestError(err, 'Unable to save course.'));
    } finally {
      setSavingAction(false);
    }
  };

  const handleDeleteCourse = async (course) => {
    if (!course?._id) return;
    setSavingAction(true);
    setError('');
    setNotice('');
    try {
      const data = await adminFetch(`/courses/${course._id}`, {
        method: 'DELETE',
      });
      setCourses((prev) => prev.filter((item) => item._id !== course._id));
      setDeletingCourse(null);
      setNotice(data.message || `Deleted "${course.title}" successfully.`);
      loadOverview();
      onCoursesUpdated?.();
    } catch (err) {
      setError(formatRequestError(err, 'Unable to delete course.'));
    } finally {
      setSavingAction(false);
    }
  };

  const handleSaveUserAccess = async (userId, payload) => {
    setSavingAction(true);
    setError('');
    setNotice('');
    try {
      const data = await adminFetch(`/users/${userId}/access`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      setUsers((prev) =>
        prev.map((item) => (item.id === userId ? data.user : item))
      );
      if (user && String(user.id) === String(userId)) {
        refreshMe(token);
      }
      setManagingUser(null);
      setNotice(`Updated course access for ${data.user.name}.`);
    } catch (err) {
      setError(formatRequestError(err, 'Unable to update student course access.'));
    } finally {
      setSavingAction(false);
    }
  };

  const handleToggleUserRole = async (targetUser) => {
    const nextRole = targetUser.role === 'admin' ? 'user' : 'admin';
    setSavingAction(true);
    setError('');
    setNotice('');
    try {
      const data = await adminFetch(`/users/${targetUser.id}/role`, {
        method: 'PATCH',
        body: JSON.stringify({ role: nextRole }),
      });
      setUsers((prev) =>
        prev.map((item) => (item.id === targetUser.id ? data.user : item))
      );
      if (user && String(user.id) === String(targetUser.id)) {
        const refreshed = await refreshMe(token);
        if (refreshed?.role !== 'admin') {
          navigate('/', { replace: true });
          return;
        }
      }
      setNotice(`${data.user.name}'s role updated to "${data.user.role}".`);
    } catch (err) {
      setError(formatRequestError(err, 'Unable to update user role.'));
    } finally {
      setSavingAction(false);
    }
  };

  if (verifying) {
    return (
      <div className="min-h-screen bg-[#f8f8f8] flex items-center justify-center p-6">
        <div className="bg-[#ffffff] border border-[#e5e5e5] rounded-2xl px-8 py-6 text-center shadow-sm">
          <div className="w-8 h-8 rounded-full border-2 border-[#e5e5e5] border-t-[#ff6100] animate-spin mx-auto mb-3" />
          <p className="font-body text-sm font-medium text-[#525252]">
            Verifying admin access...
          </p>
        </div>
      </div>
    );
  }

  if (!authorized) {
    return (
      <div className="min-h-screen bg-[#f8f8f8] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-[#ffffff] border border-[#e5e5e5] rounded-2xl p-6 text-center space-y-4">
          <h1 className="font-heading font-bold text-xl text-[#000000]">
            Unable to Open Admin Dashboard
          </h1>
          <p className="font-body text-sm text-[#525252]">
            {error || 'Your session could not be verified with the backend server.'}
          </p>
          <button
            type="button"
            onClick={() => navigate('/', { replace: true })}
            className="font-body text-sm font-bold bg-[#ff6100] hover:bg-[#000000] text-[#ffffff] px-5 py-2.5 rounded-lg cursor-pointer"
          >
            Back to Website
          </button>
        </div>
      </div>
    );
  }

  const sidebarContent = (
    <>
      <div>
        <div className="px-5 py-6 border-b border-[#525252]/40 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/favicon.png?v=2"
              alt="Zinmatt Admin"
              className="w-9 h-9 rounded-lg object-contain shrink-0"
            />
            <div className="min-w-0">
              <span className="block font-heading font-bold text-base text-[#ffffff] truncate">
                Zinmatt Admin
              </span>
              <span className="block font-body text-[11px] text-[#e5e5e5]/75">
                Operations Console
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(false)}
            aria-label="Close sidebar"
            className="lg:hidden p-1.5 rounded-lg text-[#e5e5e5] hover:text-[#ffffff] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="p-4 space-y-1.5" aria-label="Admin Navigation">
          {SIDEBAR_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  switchTab(tab.id);
                  setMobileDrawerOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-body text-sm font-semibold transition-colors cursor-pointer ${isActive
                  ? 'bg-[#ff6100] text-[#ffffff]'
                  : 'text-[#e5e5e5] hover:bg-[#ffffff]/10 hover:text-[#ffffff]'
                  }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-[#525252]/40 space-y-3">
        <div className="bg-[#ffffff]/10 rounded-xl p-3">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="font-heading font-bold text-xs text-[#ffffff] truncate">
              {user?.name || 'Admin'}
            </span>
            <span className="font-body text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#ff6100] text-[#ffffff]">
              ADMIN
            </span>
          </div>
          <span className="block font-body text-[11px] text-[#e5e5e5]/75 truncate">
            {user?.email}
          </span>
        </div>

        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-lg font-body text-xs sm:text-sm font-semibold text-[#ffffff] border border-[#525252] hover:border-[#ff6100] hover:text-[#ff6100] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span>Back to Website</span>
          </button>

          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/', { replace: true });
            }}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-lg font-body text-xs sm:text-sm font-semibold text-[#e5e5e5] hover:bg-[#ffffff]/10 hover:text-[#ffffff] transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </>
  );

  const currentTabMeta = SIDEBAR_TABS.find((t) => t.id === activeTab) || SIDEBAR_TABS[0];

  return (
    <div className="min-h-screen flex bg-[#f8f8f8] text-[#000000]">
      {/* Full-Height Fixed/Sticky Left Sidebar (Desktop) */}
      <aside className="hidden lg:flex w-64 shrink-0 min-h-screen max-h-screen sticky top-0 bg-[#000000] text-[#ffffff] flex-col justify-between overflow-y-auto">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileDrawerOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-[#000000]/65 flex"
          onClick={() => setMobileDrawerOpen(false)}
        >
          <aside
            className="w-64 min-h-screen bg-[#000000] text-[#ffffff] flex flex-col justify-between overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="bg-[#ffffff] border-b border-[#e5e5e5] px-5 sm:px-8 py-4 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden p-2 rounded-lg border border-[#e5e5e5] text-[#000000] hover:border-[#ff6100] cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <h1 className="font-heading font-bold text-xl sm:text-2xl text-[#000000] truncate">
                {currentTabMeta.label}
              </h1>
              <p className="font-body text-xs text-[#525252]">
                Live MongoDB data &amp; role-verified controls
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {activeTab === 'overview' && (
              <div ref={exportMenuRef} className="relative">
                <button
                  type="button"
                  disabled={Boolean(exportingType)}
                  onClick={() => setExportMenuOpen((prev) => !prev)}
                  aria-expanded={exportMenuOpen}
                  className="inline-flex items-center gap-1.5 font-body text-xs sm:text-sm font-bold bg-[#242424] hover:bg-[#ff6100] text-[#ffffff] px-3.5 py-2 rounded-lg transition-colors cursor-pointer disabled:opacity-60"
                >
                  <Download className="w-4 h-4 shrink-0" />
                  <span>{exportingType ? 'Exporting...' : 'Export CSV'}</span>
                  <ChevronDown className="w-3.5 h-3.5 shrink-0" />
                </button>

                {exportMenuOpen && (
                  <div className="absolute right-0 mt-2 w-60 bg-[#ffffff] border border-[#e5e5e5] rounded-xl shadow-xl py-1.5 z-40 font-body">
                    <button
                      type="button"
                      onClick={() => handleExportCsv('students')}
                      className="w-full text-left px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#000000] hover:bg-[#f8f8f8] hover:text-[#ff6100] flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <span>Students Data (.csv)</span>
                      <Users className="w-3.5 h-3.5 text-[#525252] shrink-0" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleExportCsv('enrollments')}
                      className="w-full text-left px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#000000] hover:bg-[#f8f8f8] hover:text-[#ff6100] flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <span>All Enrollments (.csv)</span>
                      <Receipt className="w-3.5 h-3.5 text-[#525252] shrink-0" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleExportCsv('monthly-enrollments')}
                      className="w-full text-left px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#000000] hover:bg-[#f8f8f8] hover:text-[#ff6100] flex items-center justify-between gap-2 border-t border-[#e5e5e5] cursor-pointer"
                    >
                      <span>{formatMonthLabel(selectedMonth)} Orders (.csv)</span>
                      <Calendar className="w-3.5 h-3.5 text-[#ff6100] shrink-0" />
                    </button>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'courses' && (
              <button
                type="button"
                onClick={() => setCourseModalState({ mode: 'create', course: null })}
                className="inline-flex items-center gap-1.5 font-body text-xs sm:text-sm font-bold bg-[#ff6100] hover:bg-[#000000] text-[#ffffff] px-4 py-2 rounded-lg transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Course</span>
              </button>
            )}

            {activeTab === 'coupons' && (
              <button
                type="button"
                onClick={() => setCouponModalState({ mode: 'create', coupon: null })}
                className="inline-flex items-center gap-1.5 font-body text-xs sm:text-sm font-bold bg-[#ff6100] hover:bg-[#000000] text-[#ffffff] px-4 py-2 rounded-lg transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Create Coupon</span>
              </button>
            )}

            <button
              type="button"
              disabled={loadingTab}
              onClick={() => {
                if (activeTab === 'overview') loadOverview();
                else if (activeTab === 'courses') loadCourses();
                else if (activeTab === 'homepage') loadHomepage();
                else if (activeTab === 'coupons') loadCoupons();
                else if (activeTab === 'enrollments') {
                  if (enrollmentDebounceRef.current) {
                    window.clearTimeout(enrollmentDebounceRef.current);
                    enrollmentDebounceRef.current = null;
                  }
                  loadEnrollments(enrollmentSearch, enrollmentTypeFilter);
                } else if (activeTab === 'users') {
                  if (userDebounceRef.current) {
                    window.clearTimeout(userDebounceRef.current);
                    userDebounceRef.current = null;
                  }
                  loadUsers(userSearch, userRoleFilter);
                }
              }}
              className="inline-flex items-center gap-2 font-body text-xs sm:text-sm font-semibold border border-[#e5e5e5] bg-[#ffffff] hover:border-[#ff6100] hover:text-[#ff6100] text-[#000000] px-3.5 py-2 rounded-lg transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${loadingTab ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-8 space-y-6">
          {error && (
            <div
              role="alert"
              className="font-body text-sm font-medium text-[#000000] bg-[#ffffff] border border-[#ff6100] rounded-xl px-4 py-3 flex items-center justify-between gap-3"
            >
              <span>{error}</span>
              <button
                type="button"
                onClick={() => setError('')}
                className="text-[#525252] hover:text-[#000000] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {notice && (
            <div className="font-body text-sm font-medium text-[#000000] bg-[#ffffff] border border-[#000000] rounded-xl px-4 py-3 flex items-center justify-between gap-3">
              <span>{notice}</span>
              <button
                type="button"
                onClick={() => setNotice('')}
                className="text-[#525252] hover:text-[#000000] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
                <div className="bg-[#ffffff] border border-[#e5e5e5] rounded-2xl p-5">
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-body text-xs font-semibold uppercase tracking-wider text-[#525252]">
                      Total Revenue
                    </span>
                    <span className="w-8 h-8 rounded-lg bg-[#ff6100] text-[#ffffff] flex items-center justify-center">
                      <IndianRupee className="w-4 h-4" />
                    </span>
                  </div>
                  <h2 className="font-heading font-bold text-2xl sm:text-3xl text-[#000000]">
                    {formatCurrency(stats.totalRevenue)}
                  </h2>
                </div>

                <div className="bg-[#ffffff] border border-[#ff6100]/40 rounded-2xl p-5">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="font-body text-xs font-semibold uppercase tracking-wider text-[#525252]">
                      Monthly Revenue
                    </span>
                    <span className="w-8 h-8 rounded-lg bg-[#242424] text-[#ff6100] flex items-center justify-center shrink-0">
                      <Calendar className="w-4 h-4" />
                    </span>
                  </div>
                  <h2 className="font-heading font-bold text-2xl sm:text-3xl text-[#000000]">
                    {formatCurrency(activeMonthStats.revenue)}
                  </h2>
                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    <span className="font-body text-[11px] font-medium text-[#525252] truncate">
                      {selectedMonth === (stats.currentMonth || getCurrentMonthKey())
                        ? `This Month • ${activeMonthStats.enrollments} ${activeMonthStats.enrollments === 1 ? 'order' : 'orders'}`
                        : `${activeMonthStats.enrollments} ${activeMonthStats.enrollments === 1 ? 'order' : 'orders'}`}
                    </span>
                    <select
                      aria-label="Select revenue month"
                      value={selectedMonth}
                      onChange={(e) => setSelectedMonth(e.target.value)}
                      className="font-body text-[11px] font-semibold bg-[#f8f8f8] border border-[#e5e5e5] rounded-md px-2 py-1 text-[#000000] focus:outline-none focus:border-[#ff6100] cursor-pointer"
                    >
                      {monthOptions.map((item) => (
                        <option key={item.month} value={item.month}>
                          {formatMonthLabel(item.month)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="bg-[#ffffff] border border-[#e5e5e5] rounded-2xl p-5">
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-body text-xs font-semibold uppercase tracking-wider text-[#525252]">
                      Total Enrollments
                    </span>
                    <span className="w-8 h-8 rounded-lg bg-[#000000] text-[#ffffff] flex items-center justify-center">
                      <Receipt className="w-4 h-4" />
                    </span>
                  </div>
                  <h2 className="font-heading font-bold text-2xl sm:text-3xl text-[#000000]">
                    {stats.totalEnrollments}
                  </h2>
                </div>

                <div className="bg-[#ffffff] border border-[#e5e5e5] rounded-2xl p-5">
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-body text-xs font-semibold uppercase tracking-wider text-[#525252]">
                      Registered Students
                    </span>
                    <span className="w-8 h-8 rounded-lg bg-[#f8f8f8] border border-[#e5e5e5] text-[#000000] flex items-center justify-center">
                      <Users className="w-4 h-4" />
                    </span>
                  </div>
                  <h2 className="font-heading font-bold text-2xl sm:text-3xl text-[#000000]">
                    {stats.totalUsers}
                  </h2>
                </div>

                <div className="bg-[#ffffff] border border-[#e5e5e5] rounded-2xl p-5">
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-body text-xs font-semibold uppercase tracking-wider text-[#525252]">
                      Active Courses
                    </span>
                    <span className="w-8 h-8 rounded-lg bg-[#f8f8f8] border border-[#e5e5e5] text-[#ff6100] flex items-center justify-center">
                      <BookOpen className="w-4 h-4" />
                    </span>
                  </div>
                  <h2 className="font-heading font-bold text-2xl sm:text-3xl text-[#000000]">
                    {stats.activeCourses}
                  </h2>
                </div>
              </div>

              <section className="bg-[#ffffff] border border-[#e5e5e5] rounded-2xl overflow-hidden">
                <div className="px-6 py-4 border-b border-[#e5e5e5] flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-heading font-bold text-lg text-[#000000]">
                    Recent Enrollments
                  </h2>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={Boolean(exportingType)}
                      onClick={() => handleExportCsv('students')}
                      className="inline-flex items-center gap-1.5 font-body text-xs font-semibold border border-[#e5e5e5] bg-[#f8f8f8] hover:border-[#ff6100] hover:text-[#ff6100] text-[#000000] px-3 py-1.5 rounded-lg transition-colors cursor-pointer disabled:opacity-60"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Students CSV</span>
                    </button>
                    <button
                      type="button"
                      disabled={Boolean(exportingType)}
                      onClick={() => handleExportCsv('enrollments')}
                      className="inline-flex items-center gap-1.5 font-body text-xs font-semibold border border-[#e5e5e5] bg-[#f8f8f8] hover:border-[#ff6100] hover:text-[#ff6100] text-[#000000] px-3 py-1.5 rounded-lg transition-colors cursor-pointer disabled:opacity-60"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Enrollments CSV</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => switchTab('enrollments')}
                      className="font-body text-xs font-semibold text-[#ff6100] hover:text-[#000000] ml-1 cursor-pointer"
                    >
                      View all orders →
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#f8f8f8] border-b border-[#e5e5e5] font-body text-xs font-bold uppercase tracking-wider text-[#525252]">
                        <th className="py-3 px-5">Student</th>
                        <th className="py-3 px-5">Course / Bundle</th>
                        <th className="py-3 px-5">Amount</th>
                        <th className="py-3 px-5">Payment ID</th>
                        <th className="py-3 px-5">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#e5e5e5] font-body text-sm">
                      {recentEnrollments.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="py-8 px-5 text-center text-[#525252]">
                            No paid enrollments recorded yet.
                          </td>
                        </tr>
                      ) : (
                        recentEnrollments.map((item) => (
                          <tr key={item.id} className="hover:bg-[#f8f8f8]/70">
                            <td className="py-3.5 px-5">
                              <span className="block font-semibold text-[#000000]">
                                {item.fullName}
                              </span>
                              <span className="block text-xs text-[#525252]">{item.email}</span>
                            </td>
                            <td className="py-3.5 px-5 text-[#000000] font-medium">
                              <span className="block">
                                {item.isBundle || item.purchaseType === 'bundle_9_day'
                                  ? 'All Bundle Courses'
                                  : item.courseTitle}
                              </span>
                              {item.couponCode && (
                                <span className="block text-xs font-semibold text-[#ff6100]">
                                  Coupon: {item.couponCode}
                                </span>
                              )}
                            </td>
                            <td className="py-3.5 px-5 font-bold text-[#ff6100]">
                              {formatCurrency(item.amount)}
                            </td>
                            <td className="py-3.5 px-5 font-mono text-xs text-[#525252]">
                              {item.razorpayPaymentId}
                            </td>
                            <td className="py-3.5 px-5 text-xs text-[#525252]">
                              {formatDate(item.createdAt)}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          )}

          {/* COURSES TAB */}
          {activeTab === 'courses' && (
            <section className="bg-[#ffffff] border border-[#e5e5e5] rounded-2xl overflow-hidden">
              <div className="px-6 py-4 border-b border-[#e5e5e5] flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-heading font-bold text-lg text-[#000000]">
                    Courses Management
                  </h2>
                  <p className="font-body text-xs text-[#525252] mt-0.5">
                    Add, edit, or delete courses with card images, video URLs, pricing, and topics saved in MongoDB.
                  </p>
                </div>
                <span className="font-body text-xs font-bold bg-[#f8f8f8] border border-[#e5e5e5] text-[#000000] px-3 py-1 rounded-full">
                  {courses.length} Total Courses
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#f8f8f8] border-b border-[#e5e5e5] font-body text-xs font-bold uppercase tracking-wider text-[#525252]">
                      <th className="py-3 px-5">Course &amp; Day</th>
                      <th className="py-3 px-5">Title &amp; Mentor</th>
                      <th className="py-3 px-5">Price</th>
                      <th className="py-3 px-5">Topics</th>
                      <th className="py-3 px-5">Video URL</th>
                      <th className="py-3 px-5">Status</th>
                      <th className="py-3 px-5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e5e5e5] font-body text-sm">
                    {courses.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-8 px-5 text-center text-[#525252]">
                          No courses found in MongoDB. Click &ldquo;+ Add Course&rdquo; to create one.
                        </td>
                      </tr>
                    ) : (
                      courses.map((course) => {
                        const thumbUrl = course.imageUrl || course.coverImage || '';
                        return (
                          <tr key={course._id} className="hover:bg-[#f8f8f8]/70">
                            <td className="py-3.5 px-5 whitespace-nowrap">
                              <div className="flex items-center gap-3">
                                {thumbUrl ? (
                                  <img
                                    src={thumbUrl}
                                    alt={course.title}
                                    className="w-12 h-9 rounded-lg object-cover border border-[#e5e5e5] shrink-0 bg-[#000000]"
                                  />
                                ) : null}
                                <span className="inline-block font-heading font-bold text-xs px-2.5 py-1 rounded-md bg-[#000000] text-[#ffffff]">
                                  {course.dayLabel || `Day ${course.dayNumber}`}
                                </span>
                              </div>
                            </td>
                            <td className="py-3.5 px-5 max-w-md">
                              <span className="block font-semibold text-[#000000]">
                                {course.title}
                              </span>
                              <span className="block text-xs text-[#525252]">
                                Mentor: {course.mentor}
                              </span>
                            </td>
                            <td className="py-3.5 px-5 font-bold text-[#ff6100] whitespace-nowrap">
                              {formatCurrency(course.price)}
                            </td>
                            <td className="py-3.5 px-5 text-xs text-[#525252] whitespace-nowrap">
                              {course.topics?.length || 0} topics
                            </td>
                            <td className="py-3.5 px-5 font-mono text-xs text-[#525252] max-w-[240px]">
                              {course.videoUrl ? (
                                <span className="block truncate text-[#ff6100] font-semibold">
                                  {course.videoUrl}
                                </span>
                              ) : (
                                <span className="block text-[#525252]">No video added</span>
                              )}
                            </td>
                            <td className="py-3.5 px-5 whitespace-nowrap">
                              <span
                                className={`inline-block font-body text-xs font-bold px-2.5 py-1 rounded-full ${course.isActive !== false
                                  ? 'bg-[#ff6100]/15 text-[#ff6100]'
                                  : 'bg-[#f8f8f8] text-[#525252] border border-[#e5e5e5]'
                                  }`}
                              >
                                {course.isActive !== false ? 'Active' : 'Inactive'}
                              </span>
                            </td>
                            <td className="py-3.5 px-5 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setCourseModalState({ mode: 'edit', course })
                                  }
                                  className="inline-flex items-center gap-1.5 font-body text-xs font-semibold border border-[#000000] text-[#000000] hover:bg-[#000000] hover:text-[#ffffff] px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                  <span>Edit</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDeletingCourse(course)}
                                  className="inline-flex items-center gap-1.5 font-body text-xs font-semibold border border-[#e5e5e5] text-[#525252] hover:border-[#ff6100] hover:text-[#ff6100] px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>Delete</span>
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* HOMEPAGE MANAGEMENT TAB */}
          {activeTab === 'homepage' && (
            <HomepageManager
              key={homepageVersion}
              homepage={homepage}
              onSaveSection={handleSaveHomepageSection}
              saving={savingAction}
            />
          )}

          {/* COUPONS MANAGEMENT TAB */}
          {activeTab === 'coupons' && (
            <CouponsManager
              coupons={coupons}
              summary={couponSummary}
              saving={savingAction}
              onOpenCreate={() => setCouponModalState({ mode: 'create', coupon: null })}
              onOpenEdit={(coupon) => setCouponModalState({ mode: 'edit', coupon })}
              onToggleActive={handleToggleCouponActive}
              onOpenDelete={(coupon) => setDeletingCoupon(coupon)}
            />
          )}

          {/* ENROLLMENTS & ORDERS TAB */}
          {activeTab === 'enrollments' && (
            <section className="bg-[#ffffff] border border-[#e5e5e5] rounded-2xl overflow-hidden">
              <div className="px-6 py-4 border-b border-[#e5e5e5] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="font-heading font-bold text-lg text-[#000000]">
                    Enrollments &amp; Orders
                  </h2>
                  <p className="font-body text-xs text-[#525252]">
                    Search by student name, email, phone, Razorpay order ID, or payment ID.
                  </p>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (enrollmentDebounceRef.current) {
                      window.clearTimeout(enrollmentDebounceRef.current);
                      enrollmentDebounceRef.current = null;
                    }
                    loadEnrollments(enrollmentSearch, enrollmentTypeFilter);
                  }}
                  className="flex flex-wrap items-center gap-2"
                >
                  <div className="relative">
                    <Search className="w-4 h-4 text-[#525252] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={enrollmentSearch}
                      onChange={(e) => handleEnrollmentSearchChange(e.target.value)}
                      placeholder="Search orders..."
                      aria-label="Search orders"
                      className="font-body text-xs sm:text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg pl-9 pr-8 py-2 text-[#000000] focus:outline-none focus:border-[#ff6100]"
                    />
                    {enrollmentSearch && (
                      <button
                        type="button"
                        onClick={handleClearEnrollmentSearch}
                        aria-label="Clear order search"
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#525252] hover:text-[#000000] cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <select
                    value={enrollmentTypeFilter}
                    onChange={(e) => {
                      const next = e.target.value;
                      if (enrollmentDebounceRef.current) {
                        window.clearTimeout(enrollmentDebounceRef.current);
                        enrollmentDebounceRef.current = null;
                      }
                      setEnrollmentTypeFilter(next);
                      loadEnrollments(enrollmentSearch, next);
                    }}
                    className="font-body text-xs sm:text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3 py-2 text-[#000000] focus:outline-none focus:border-[#ff6100]"
                  >
                    <option value="">All Types</option>
                    <option value="single_day">Single Day</option>
                    <option value="bundle_9_day">9-Day Bundle</option>
                  </select>
                  <button
                    type="submit"
                    className="font-body text-xs sm:text-sm font-bold bg-[#ff6100] hover:bg-[#000000] text-[#ffffff] px-4 py-2 rounded-lg transition-colors cursor-pointer"
                  >
                    Search
                  </button>
                </form>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#f8f8f8] border-b border-[#e5e5e5] font-body text-xs font-bold uppercase tracking-wider text-[#525252]">
                      <th className="py-3 px-5">Student</th>
                      <th className="py-3 px-5">Course / Bundle</th>
                      <th className="py-3 px-5">Amount</th>
                      <th className="py-3 px-5">Order &amp; Payment IDs</th>
                      <th className="py-3 px-5">Status</th>
                      <th className="py-3 px-5">Date</th>
                      <th className="py-3 px-5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e5e5e5] font-body text-sm">
                    {enrollments.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-8 px-5 text-center text-[#525252]">
                          <span>No matching paid enrollments found.</span>
                          {(enrollmentSearch.trim() || enrollmentTypeFilter) && (
                            <button
                              type="button"
                              onClick={() => {
                                if (enrollmentDebounceRef.current) {
                                  window.clearTimeout(enrollmentDebounceRef.current);
                                  enrollmentDebounceRef.current = null;
                                }
                                setEnrollmentSearch('');
                                setEnrollmentTypeFilter('');
                                loadEnrollments('', '');
                              }}
                              className="ml-2 font-semibold text-[#ff6100] hover:underline cursor-pointer"
                            >
                              Reset filters
                            </button>
                          )}
                        </td>
                      </tr>
                    ) : (
                      enrollments.map((item) => (
                        <tr key={item.id} className="hover:bg-[#f8f8f8]/70">
                          <td className="py-3.5 px-5">
                            <span className="block font-semibold text-[#000000]">
                              {item.fullName}
                            </span>
                            <span className="block text-xs text-[#525252]">{item.email}</span>
                            <span className="block text-xs text-[#525252]">{item.phone}</span>
                          </td>
                          <td className="py-3.5 px-5 text-[#000000] font-medium max-w-xs">
                            <span className="block">
                              {item.isBundle || item.purchaseType === 'bundle_9_day'
                                ? 'All Bundle Courses'
                                : item.courseTitle}
                            </span>
                            {item.couponCode && (
                              <span className="block text-xs font-semibold text-[#ff6100]">
                                Coupon: {item.couponCode}
                              </span>
                            )}
                          </td>
                          <td className="py-3.5 px-5 font-bold text-[#ff6100] whitespace-nowrap">
                            {formatCurrency(item.amount)}
                          </td>
                          <td className="py-3.5 px-5 font-mono text-xs text-[#525252]">
                            <span className="block">Order: {item.razorpayOrderId}</span>
                            <span className="block">Pay: {item.razorpayPaymentId}</span>
                          </td>
                          <td className="py-3.5 px-5 whitespace-nowrap">
                            <span
                              className={`inline-block font-body text-xs font-bold uppercase px-2.5 py-1 rounded-full ${
                                item.status === 'free_coupon'
                                  ? 'bg-[#ff6100] text-[#ffffff]'
                                  : 'bg-[#000000] text-[#ffffff]'
                              }`}
                            >
                              {item.status === 'free_coupon' ? 'FREE COUPON' : item.status}
                            </span>
                          </td>
                          <td className="py-3.5 px-5 text-xs text-[#525252] whitespace-nowrap">
                            {formatDate(item.createdAt)}
                          </td>
                          <td className="py-3.5 px-5 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => setDeletingEnrollment(item)}
                              aria-label={`Delete order for ${item.fullName}`}
                              title="Delete order"
                              className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-[#e5e5e5] text-[#525252] hover:border-[#ff6100] hover:text-[#ff6100] transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* STUDENTS & ACCESS TAB */}
          {activeTab === 'users' && (
            <section className="bg-[#ffffff] border border-[#e5e5e5] rounded-2xl overflow-hidden">
              <div className="px-6 py-4 border-b border-[#e5e5e5] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="font-heading font-bold text-lg text-[#000000]">
                    Students &amp; Course Access
                  </h2>
                  <p className="font-body text-xs text-[#525252]">
                    Manage individual Day 1–9 / bundle access and admin roles.
                  </p>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (userDebounceRef.current) {
                      window.clearTimeout(userDebounceRef.current);
                      userDebounceRef.current = null;
                    }
                    loadUsers(userSearch, userRoleFilter);
                  }}
                  className="flex flex-wrap items-center gap-2"
                >
                  <div className="relative">
                    <Search className="w-4 h-4 text-[#525252] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={userSearch}
                      onChange={(e) => handleUserSearchChange(e.target.value)}
                      placeholder="Search users..."
                      aria-label="Search users"
                      className="font-body text-xs sm:text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg pl-9 pr-8 py-2 text-[#000000] focus:outline-none focus:border-[#ff6100]"
                    />
                    {userSearch && (
                      <button
                        type="button"
                        onClick={handleClearUserSearch}
                        aria-label="Clear user search"
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#525252] hover:text-[#000000] cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <select
                    value={userRoleFilter}
                    onChange={(e) => {
                      const next = e.target.value;
                      if (userDebounceRef.current) {
                        window.clearTimeout(userDebounceRef.current);
                        userDebounceRef.current = null;
                      }
                      setUserRoleFilter(next);
                      loadUsers(userSearch, next);
                    }}
                    className="font-body text-xs sm:text-sm bg-[#f8f8f8] border border-[#e5e5e5] rounded-lg px-3 py-2 text-[#000000] focus:outline-none focus:border-[#ff6100]"
                  >
                    <option value="">All Roles</option>
                    <option value="user">Students</option>
                    <option value="admin">Admins</option>
                  </select>
                  <button
                    type="submit"
                    className="font-body text-xs sm:text-sm font-bold bg-[#ff6100] hover:bg-[#000000] text-[#ffffff] px-4 py-2 rounded-lg transition-colors cursor-pointer"
                  >
                    Search
                  </button>
                </form>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#f8f8f8] border-b border-[#e5e5e5] font-body text-xs font-bold uppercase tracking-wider text-[#525252]">
                      <th className="py-3 px-5">Student</th>
                      <th className="py-3 px-5">Auth Method</th>
                      <th className="py-3 px-5">Course Access</th>
                      <th className="py-3 px-5">Role</th>
                      <th className="py-3 px-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e5e5e5] font-body text-sm">
                    {users.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-8 px-5 text-center text-[#525252]">
                          <span>No matching users found.</span>
                          {(userSearch.trim() || userRoleFilter) && (
                            <button
                              type="button"
                              onClick={() => {
                                if (userDebounceRef.current) {
                                  window.clearTimeout(userDebounceRef.current);
                                  userDebounceRef.current = null;
                                }
                                setUserSearch('');
                                setUserRoleFilter('');
                                loadUsers('', '');
                              }}
                              className="ml-2 font-semibold text-[#ff6100] hover:underline cursor-pointer"
                            >
                              Reset filters
                            </button>
                          )}
                        </td>
                      </tr>
                    ) : (
                      users.map((item) => {
                        const isItemAdmin = item.role === 'admin';
                        const accessSummary = item.hasFullBundle
                          ? 'Full 9-Day Bundle'
                          : (item.purchasedCourses?.length || 0) > 0
                            ? `Days: ${item.purchasedCourses.join(', ')}`
                            : 'No courses unlocked';

                        return (
                          <tr key={item.id} className="hover:bg-[#f8f8f8]/70">
                            <td className="py-3.5 px-5">
                              <span className="block font-semibold text-[#000000]">
                                {item.name}
                              </span>
                              <span className="block text-xs text-[#525252]">{item.email}</span>
                            </td>
                            <td className="py-3.5 px-5 text-xs font-semibold text-[#525252]">
                              {item.authMethod}
                            </td>
                            <td className="py-3.5 px-5 text-xs font-medium text-[#000000]">
                              {accessSummary}
                            </td>
                            <td className="py-3.5 px-5 whitespace-nowrap">
                              <span
                                className={`inline-flex items-center gap-1 font-body text-xs font-bold uppercase px-2.5 py-1 rounded-full ${isItemAdmin
                                  ? 'bg-[#ff6100] text-[#ffffff]'
                                  : 'bg-[#f8f8f8] text-[#000000] border border-[#e5e5e5]'
                                  }`}
                              >
                                <Shield className="w-3 h-3" />
                                <span>{item.role}</span>
                              </span>
                            </td>
                            <td className="py-3.5 px-5 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => setManagingUser(item)}
                                  className="font-body text-xs font-semibold border border-[#000000] text-[#000000] hover:bg-[#000000] hover:text-[#ffffff] px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                                >
                                  Manage Access
                                </button>
                                <button
                                  type="button"
                                  disabled={savingAction}
                                  onClick={() => handleToggleUserRole(item)}
                                  className="font-body text-xs font-semibold border border-[#e5e5e5] text-[#525252] hover:border-[#ff6100] hover:text-[#ff6100] disabled:opacity-60 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                                >
                                  {isItemAdmin ? 'Set as User' : 'Make Admin'}
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </main>
      </div>

      {courseModalState && (
        <CourseFormModal
          key={courseModalState.course?._id || 'create-new-course'}
          course={courseModalState.course}
          defaultDayNumber={nextDayNumber}
          onClose={() => setCourseModalState(null)}
          onSave={handleSaveCourse}
          saving={savingAction}
        />
      )}

      {deletingCourse && (
        <DeleteCourseModal
          course={deletingCourse}
          onClose={() => setDeletingCourse(null)}
          onConfirm={handleDeleteCourse}
          deleting={savingAction}
        />
      )}

      {deletingEnrollment && (
        <DeleteEnrollmentModal
          enrollment={deletingEnrollment}
          onClose={() => setDeletingEnrollment(null)}
          onConfirm={handleDeleteEnrollment}
          deleting={savingAction}
        />
      )}

      {couponModalState && (
        <CouponFormModal
          key={couponModalState.coupon?.id || 'create-new-coupon'}
          coupon={couponModalState.coupon}
          onClose={() => setCouponModalState(null)}
          onSave={handleSaveCoupon}
          saving={savingAction}
        />
      )}

      {deletingCoupon && (
        <DeleteCouponModal
          coupon={deletingCoupon}
          onClose={() => setDeletingCoupon(null)}
          onConfirm={handleDeleteCoupon}
          deleting={savingAction}
        />
      )}

      {managingUser && (
        <ManageAccessModal
          user={managingUser}
          availableDayNumbers={availableDayNumbers}
          onClose={() => setManagingUser(null)}
          onSave={handleSaveUserAccess}
          saving={savingAction}
        />
      )}
    </div>
  );
}
