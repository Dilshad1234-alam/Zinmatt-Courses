const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Enrollment = require('../models/Enrollment');
const User = require('../models/User');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const ALL_DAY_IDS = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const COMPLETED_STATUSES = new Set(['paid', 'free_coupon']);

const normalizeEmail = (value) => String(value || '').trim().toLowerCase();

const isBundleDoc = (enrollment) =>
  Boolean(enrollment?.isBundle) ||
  enrollment?.purchaseType === 'bundle_9_day' ||
  (Array.isArray(enrollment?.dayIds) && enrollment.dayIds.length >= ALL_DAY_IDS.length);

const sortByPriorityDesc = (a, b) => {
  const aBundle = isBundleDoc(a) ? 1 : 0;
  const bBundle = isBundleDoc(b) ? 1 : 0;
  if (aBundle !== bBundle) return bBundle - aBundle;

  const aPaid = a.status === 'paid' && Number(a.amount || 0) > 0 ? 1 : 0;
  const bPaid = b.status === 'paid' && Number(b.amount || 0) > 0 ? 1 : 0;
  if (aPaid !== bPaid) return bPaid - aPaid;

  const amountDiff = Number(b.amount || 0) - Number(a.amount || 0);
  if (amountDiff !== 0) return amountDiff;

  return new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime();
};

const runCleanup = async () => {
  const args = new Set(process.argv.slice(2));
  const isDryRun = args.has('--dry-run');

  console.log('============================================================');
  console.log(
    isDryRun
      ? 'Zinmatt Enrollments Cleanup [DRY RUN - NO DATABASE CHANGES]'
      : 'Zinmatt Enrollments Cleanup [LIVE EXECUTION]'
  );
  console.log('============================================================');

  await connectDB();

  const [users, enrollments] = await Promise.all([
    User.find(
      {},
      { _id: 1, name: 1, email: 1, purchasedCourses: 1, revokedCourses: 1, hasFullBundle: 1 }
    ).lean(),
    Enrollment.find().sort({ createdAt: 1 }).lean(),
  ]);

  const userByEmail = new Map();
  for (const user of users) {
    const email = normalizeEmail(user.email);
    if (email) {
      userByEmail.set(email, user);
    }
  }

  const orphanEnrollments = [];
  const enrollmentsByEmail = new Map();

  for (const enrollment of enrollments) {
    const email = normalizeEmail(enrollment.email);
    if (!email || !userByEmail.has(email)) {
      orphanEnrollments.push(enrollment);
      continue;
    }

    if (!enrollmentsByEmail.has(email)) {
      enrollmentsByEmail.set(email, []);
    }
    enrollmentsByEmail.get(email).push(enrollment);
  }

  const duplicateEnrollments = [];
  const userSyncOps = [];

  for (const [email, userEnrollments] of enrollmentsByEmail.entries()) {
    const userDoc = userByEmail.get(email);
    const completedEnrollments = userEnrollments.filter((e) =>
      COMPLETED_STATUSES.has(e.status)
    );
    const otherEnrollments = userEnrollments.filter(
      (e) => !COMPLETED_STATUSES.has(e.status)
    );

    // Discard non-completed leftover records if the user already has completed ones
    if (completedEnrollments.length > 0 && otherEnrollments.length > 0) {
      duplicateEnrollments.push(...otherEnrollments);
    }

    const activePool =
      completedEnrollments.length > 0 ? completedEnrollments : userEnrollments;
    const sortedPool = [...activePool].sort(sortByPriorityDesc);

    const hasAnyBundle =
      Boolean(userDoc?.hasFullBundle) || sortedPool.some((e) => isBundleDoc(e));

    const keptForUser = [];
    const coveredDays = new Set();

    if (hasAnyBundle && sortedPool.length > 0) {
      // Keep one canonical enrollment for bundle-level learners; drop repeat records
      keptForUser.push(sortedPool[0]);
      for (let i = 1; i < sortedPool.length; i += 1) {
        duplicateEnrollments.push(sortedPool[i]);
      }
      for (const id of ALL_DAY_IDS) {
        coveredDays.add(id);
      }
      for (const e of sortedPool) {
        for (const dayId of e.dayIds || []) {
          coveredDays.add(dayId);
        }
      }
    } else {
      for (const item of sortedPool) {
        const itemDays = Array.isArray(item.dayIds) ? item.dayIds : [];
        const addsNewDay = itemDays.some((dayId) => !coveredDays.has(dayId));
        if (addsNewDay || keptForUser.length === 0) {
          keptForUser.push(item);
          for (const dayId of itemDays) {
            coveredDays.add(dayId);
          }
        } else {
          duplicateEnrollments.push(item);
        }
      }
    }

    const revokedSet = new Set(userDoc?.revokedCourses || []);
    const existingPurchased = Array.isArray(userDoc?.purchasedCourses)
      ? userDoc.purchasedCourses
      : [];
    const mergedSet = new Set(existingPurchased);
    for (const dayId of coveredDays) {
      if (!revokedSet.has(dayId)) {
        mergedSet.add(dayId);
      }
    }
    const nextPurchased = Array.from(mergedSet).sort((a, b) => a - b);
    const nextHasFullBundle =
      revokedSet.size === 0 &&
      (Boolean(userDoc?.hasFullBundle) ||
        hasAnyBundle ||
        nextPurchased.length >= ALL_DAY_IDS.length);

    const purchasedChanged =
      nextPurchased.length !== existingPurchased.length ||
      nextPurchased.some((val, idx) => val !== [...existingPurchased].sort((a, b) => a - b)[idx]);
    const bundleChanged = nextHasFullBundle !== Boolean(userDoc?.hasFullBundle);

    if (userDoc?._id && (purchasedChanged || bundleChanged)) {
      userSyncOps.push({
        userId: userDoc._id,
        email,
        purchasedCourses: nextPurchased,
        hasFullBundle: nextHasFullBundle,
      });
    }
  }

  console.log(`Registered users scanned       : ${users.length}`);
  console.log(`Total enrollments scanned      : ${enrollments.length}`);
  console.log(`Orphan (non-registered) orders : ${orphanEnrollments.length}`);
  console.log(`Duplicate / repeat orders      : ${duplicateEnrollments.length}`);
  console.log(`Users needing access sync      : ${userSyncOps.length}`);

  if (orphanEnrollments.length > 0) {
    console.log('\nSample orphan enrollments (first 10):');
    for (const item of orphanEnrollments.slice(0, 10)) {
      console.log(
        `  - [${item._id}] ${item.email || 'no-email'} | ${item.fullName || 'N/A'} | ₹${item.amount ?? 0} | ${item.status}`
      );
    }
  }

  if (duplicateEnrollments.length > 0) {
    console.log('\nSample duplicate enrollments (first 10):');
    for (const item of duplicateEnrollments.slice(0, 10)) {
      console.log(
        `  - [${item._id}] ${item.email} | ${item.courseTitle || 'Bundle/Course'} | ₹${item.amount ?? 0} | ${item.razorpayOrderId}`
      );
    }
  }

  if (!isDryRun) {
    const orphanIds = orphanEnrollments.map((item) => item._id);
    const duplicateIds = duplicateEnrollments.map((item) => item._id);

    if (orphanIds.length > 0) {
      const orphanRes = await Enrollment.deleteMany({ _id: { $in: orphanIds } });
      console.log(`\nRemoved orphan enrollments     : ${orphanRes.deletedCount}`);
    }

    if (duplicateIds.length > 0) {
      const dupRes = await Enrollment.deleteMany({ _id: { $in: duplicateIds } });
      console.log(`Removed duplicate enrollments  : ${dupRes.deletedCount}`);
    }

    for (const op of userSyncOps) {
      await User.updateOne(
        { _id: op.userId },
        {
          $addToSet: { purchasedCourses: { $each: op.purchasedCourses } },
          $set: { hasFullBundle: op.hasFullBundle },
        }
      );
    }
    if (userSyncOps.length > 0) {
      console.log(`Synced user access records     : ${userSyncOps.length}`);
    }

    const remainingTotal = await Enrollment.countDocuments();
    console.log(`\nRemaining valid enrollments    : ${remainingTotal}`);
  } else {
    const projectedRemaining =
      enrollments.length - orphanEnrollments.length - duplicateEnrollments.length;
    console.log(`\nProjected valid enrollments    : ${projectedRemaining}`);
    console.log('Dry run complete. Re-run without --dry-run to apply changes.');
  }

  console.log('============================================================');
};

runCleanup()
  .catch((err) => {
    console.error('Enrollment cleanup failed:', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect().catch(() => {});
  });
