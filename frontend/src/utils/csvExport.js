const FORMULA_PREFIX_REGEX = /^[=+\-@\t\r]/;

export const getCurrentMonthKey = () => {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
    }).formatToParts(new Date());
    const year = parts.find((p) => p.type === 'year')?.value;
    const month = parts.find((p) => p.type === 'month')?.value;
    if (year && month) return `${year}-${month}`;
  } catch {
    // Fallback below if Intl timeZone fails
  }
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
};

export const formatMonthLabel = (monthKey) => {
  if (!monthKey || !/^\d{4}-\d{2}$/.test(monthKey)) return monthKey || 'This Month';
  const [yearStr, monthStr] = monthKey.split('-');
  const d = new Date(Number(yearStr), Number(monthStr) - 1, 1);
  if (Number.isNaN(d.getTime())) return monthKey;
  return d.toLocaleDateString('en-IN', {
    month: 'short',
    year: 'numeric',
  });
};

const formatCsvDate = (value) => {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
};

export const escapeCsvCell = (rawValue) => {
  if (rawValue === null || rawValue === undefined) return '';
  if (typeof rawValue === 'number') {
    return Number.isFinite(rawValue) ? String(rawValue) : '';
  }
  if (typeof rawValue === 'boolean') {
    return rawValue ? 'Yes' : 'No';
  }

  let text = String(rawValue);
  if (FORMULA_PREFIX_REGEX.test(text)) {
    text = `'${text}`;
  }

  if (/[",\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
};

export const buildCsvContent = (headers, rows) => {
  const headerLine = headers.map(escapeCsvCell).join(',');
  const bodyLines = rows.map((row) => row.map(escapeCsvCell).join(','));
  return `\uFEFF${[headerLine, ...bodyLines].join('\r\n')}`;
};

export const triggerCsvDownload = (filename, headers, rows) => {
  const csvContent = buildCsvContent(headers, rows);
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => window.URL.revokeObjectURL(url), 1000);
};

export const downloadStudentsCsv = (students = [], monthKey = getCurrentMonthKey()) => {
  const headers = [
    'Student Name',
    'Email',
    'Role',
    'Verified Status',
    'Auth Method',
    'Full Bundle Status',
    'Enrolled Courses Count',
    'Enrolled Courses',
    'Joined Date',
  ];

  const rows = students.map((student) => {
    const courseNums = Array.isArray(student.purchasedCourses)
      ? [...student.purchasedCourses].sort((a, b) => a - b)
      : [];
    const courseListText = student.hasFullBundle
      ? `All Days (${courseNums.length > 0 ? courseNums.map((n) => `Day ${n}`).join(', ') : 'Full 9-Day Bundle'})`
      : courseNums.length > 0
        ? courseNums.map((n) => `Day ${n}`).join(', ')
        : 'None';

    return [
      student.name || '',
      student.email || '',
      student.role === 'admin' ? 'Admin' : 'Student',
      student.isEmailVerified ? 'Verified' : 'Unverified',
      student.authMethod || 'Email OTP',
      student.hasFullBundle ? 'Full Bundle' : 'Individual / None',
      student.hasFullBundle ? Math.max(courseNums.length, 9) : courseNums.length,
      courseListText,
      formatCsvDate(student.createdAt),
    ];
  });

  triggerCsvDownload(`zinmatt-students-${monthKey}.csv`, headers, rows);
};

export const downloadEnrollmentsCsv = (
  enrollments = [],
  monthKey = getCurrentMonthKey()
) => {
  const headers = [
    'Student Name',
    'Email',
    'Phone',
    'Course / Bundle',
    'Purchase Type',
    'Coupon Used',
    'Amount (₹)',
    'Payment Method',
    'Order ID',
    'Payment ID',
    'Status',
    'Date',
  ];

  const rows = enrollments.map((item) => {
    const isBundle = Boolean(item.isBundle || item.purchaseType === 'bundle_9_day');
    return [
      item.fullName || '',
      item.email || '',
      item.phone || '',
      isBundle ? 'All Bundle Courses' : item.courseTitle || '',
      isBundle ? '9-Day Bundle' : 'Single Day',
      item.couponCode || '—',
      Number(item.amount || 0),
      item.paymentMethod || 'razorpay',
      item.razorpayOrderId || '',
      item.razorpayPaymentId || '',
      item.status === 'free_coupon' ? 'FREE COUPON' : item.status || 'paid',
      formatCsvDate(item.createdAt),
    ];
  });

  triggerCsvDownload(`zinmatt-enrollments-${monthKey}.csv`, headers, rows);
};
