const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');
const User = require('../models/User');
const PendingUser = require('../models/PendingUser');
const Enrollment = require('../models/Enrollment');
const {
  buildOtpEmailTemplate,
  getBrevoConfig,
  sendBrevoEmail,
} = require('../utils/sendEmail');

const ALL_DAY_IDS = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const OTP_TTL_MS = 600 * 1000;
const MAX_OTP_ATTEMPTS = 5;

const getJwtSecret = () => {
  const secret = String(process.env.JWT_SECRET || '').trim();
  if (!secret) {
    throw new Error('JWT_SECRET is not configured in Backend/.env.');
  }
  return secret;
};

const getGoogleClientId = () => {
  const clientId = String(process.env.GOOGLE_CLIENT_ID || '').trim();
  if (!clientId || clientId === 'your_google_client_id') {
    return null;
  }
  return clientId;
};

const getGoogleClientSecret = () => {
  const secret = String(process.env.GOOGLE_CLIENT_SECRET || '').trim();
  if (!secret || secret === 'your_google_client_secret') {
    return null;
  }
  return secret;
};

const verifyGooglePayload = async ({ credential, code, accessToken, redirectUri }) => {
  const googleClientId = getGoogleClientId();
  if (!googleClientId) {
    const err = new Error(
      'Google authentication is not configured yet on the server (set GOOGLE_CLIENT_ID in Backend/.env).'
    );
    err.statusCode = 500;
    throw err;
  }

  const googleClientSecret = getGoogleClientSecret();

  if (credential) {
    const client = new OAuth2Client(googleClientId, googleClientSecret || undefined);
    const ticket = await client.verifyIdToken({
      idToken: credential,
      audience: googleClientId,
    });
    return ticket.getPayload();
  }

  if (code) {
    if (!googleClientSecret) {
      const err = new Error(
        'Google OAuth client secret is not configured on the server (set GOOGLE_CLIENT_SECRET in Backend/.env).'
      );
      err.statusCode = 500;
      throw err;
    }
    const client = new OAuth2Client(
      googleClientId,
      googleClientSecret,
      redirectUri || 'postmessage'
    );
    const { tokens } = await client.getToken(code);
    if (!tokens?.id_token) {
      const err = new Error('Google did not return an ID token. Please try again.');
      err.statusCode = 401;
      throw err;
    }
    const ticket = await client.verifyIdToken({
      idToken: tokens.id_token,
      audience: googleClientId,
    });
    return ticket.getPayload();
  }

  if (accessToken) {
    const client = new OAuth2Client(googleClientId, googleClientSecret || undefined);
    const tokenInfo = await client.getTokenInfo(accessToken);
    const matchesClient =
      tokenInfo?.aud === googleClientId || tokenInfo?.azp === googleClientId;
    if (!matchesClient) {
      const err = new Error('Google access token does not belong to this application.');
      err.statusCode = 401;
      throw err;
    }

    const userInfoRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    const userInfo = await userInfoRes.json().catch(() => null);
    if (!userInfoRes.ok || !userInfo?.email) {
      const err = new Error('Unable to fetch verified Google profile information.');
      err.statusCode = 401;
      throw err;
    }
    return userInfo;
  }

  const err = new Error('Google Sign-In token or authorization code is required.');
  err.statusCode = 400;
  throw err;
};

const generateSixDigitOtp = () => String(crypto.randomInt(100000, 1000000));

const sendRegistrationOtpEmail = async ({ to, name, otp }) => {
  await sendBrevoEmail({
    toEmail: to,
    toName: name,
    subject: `${otp} is your Zinmatt Courses verification code`,
    htmlContent: buildOtpEmailTemplate({ name, otp }),
    textContent: `Hi ${name},\n\n${otp} is your Zinmatt Courses verification code.\n\nThis code expires in 10 minutes. Do not share it with anyone.\n\n- Zinmatt Courses`,
  });
};

const signUserToken = (userId) =>
  jwt.sign({ userId: String(userId) }, getJwtSecret(), { expiresIn: '7d' });

const syncUserAccess = async (user) => {
  const paidEnrollments = await Enrollment.find({
    email: user.email,
    status: 'paid',
  });

  const courseSet = new Set(user.purchasedCourses || []);
  let hasBundle = Boolean(user.hasFullBundle);

  for (const enrollment of paidEnrollments) {
    if (enrollment.purchaseType === 'bundle_9_day') {
      hasBundle = true;
      for (const id of ALL_DAY_IDS) courseSet.add(id);
    }
    for (const dayId of enrollment.dayIds || []) {
      courseSet.add(dayId);
    }
  }

  if (hasBundle) {
    for (const id of ALL_DAY_IDS) courseSet.add(id);
  } else if (courseSet.size === ALL_DAY_IDS.length) {
    hasBundle = true;
  }

  const mergedCourses = Array.from(courseSet).sort((a, b) => a - b);
  const changed =
    hasBundle !== Boolean(user.hasFullBundle) ||
    mergedCourses.length !== (user.purchasedCourses || []).length;

  if (changed) {
    user.purchasedCourses = mergedCourses;
    user.hasFullBundle = hasBundle;
    await user.save();
  }

  return {
    purchasedCourses: mergedCourses,
    hasFullBundle: hasBundle,
    purchasedDayIds: mergedCourses.map((id) => `day-${id}`),
  };
};

const formatUser = (user, access) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  avatar: user.avatar || '',
  isEmailVerified: Boolean(user.isEmailVerified),
  hasGoogle: Boolean(user.googleId),
  purchasedCourses: access.purchasedCourses,
  purchasedDayIds: access.purchasedDayIds,
  hasFullBundle: access.hasFullBundle,
});

const respondWithAuth = async (res, statusCode, user) => {
  const access = await syncUserAccess(user);
  const token = signUserToken(user._id);
  return res.status(statusCode).json({
    success: true,
    token,
    user: formatUser(user, access),
  });
};

/**
 * POST /api/auth/google
 */
const googleAuth = async (req, res, next) => {
  try {
    const credential = String(req.body?.credential || '').trim();
    const code = String(req.body?.code || '').trim();
    const accessToken = String(req.body?.accessToken || req.body?.access_token || '').trim();
    const redirectUri = String(req.body?.redirectUri || '').trim();

    if (!credential && !code && !accessToken) {
      return res.status(400).json({
        success: false,
        message: 'Google ID token credential or authorization code is required.',
      });
    }

    const payload = await verifyGooglePayload({
      credential,
      code,
      accessToken,
      redirectUri,
    });

    if (!payload || !payload.email || payload.email_verified !== true) {
      return res.status(401).json({
        success: false,
        message: 'Unable to verify Google account email.',
      });
    }

    const email = String(payload.email).trim().toLowerCase();
    const googleId = String(payload.sub || '').trim();
    const name = String(payload.name || email.split('@')[0] || 'Student').trim();
    const avatar = String(payload.picture || '').trim();

    const lookupFilters = [{ email }];
    if (googleId) {
      lookupFilters.unshift({ googleId });
    }

    let user = await User.findOne({ $or: lookupFilters });

    if (user) {
      let dirty = false;
      if (!user.googleId && googleId) {
        user.googleId = googleId;
        dirty = true;
      }
      if (!user.isEmailVerified) {
        user.isEmailVerified = true;
        dirty = true;
      }
      if (avatar && user.avatar !== avatar) {
        user.avatar = avatar;
        dirty = true;
      }
      if (!user.name && name) {
        user.name = name;
        dirty = true;
      }
      if (dirty) await user.save();
    } else {
      user = await User.create({
        name,
        email,
        googleId,
        avatar,
        isEmailVerified: true,
      });
    }

    return respondWithAuth(res, 200, user);
  } catch (err) {
    if (err.statusCode) {
      return res.status(err.statusCode).json({
        success: false,
        message: err.message,
      });
    }
    const msg = String(err?.message || '').toLowerCase();
    if (
      msg.includes('failed to retrieve verification certificates') ||
      msg.includes('enotfound') ||
      msg.includes('econnrefused')
    ) {
      return res.status(503).json({
        success: false,
        message: 'Unable to reach Google verification servers right now. Please try again.',
      });
    }
    if (
      msg.includes('token') ||
      msg.includes('invalid_grant') ||
      msg.includes('redirect_uri_mismatch') ||
      msg.includes('wrong recipient') ||
      msg.includes('wrong number of segments')
    ) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired Google Sign-In credential. Please try again.',
      });
    }
    next(err);
  }
};

/**
 * POST /api/auth/register/send-otp
 */
const sendRegisterOtp = async (req, res, next) => {
  try {
    const name = String(req.body?.name || '').trim();
    const email = String(req.body?.email || '')
      .trim()
      .toLowerCase();
    const password = String(req.body?.password || '');

    if (name.length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Please enter your full name (at least 2 characters).',
      });
    }
    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid email address.',
      });
    }
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.',
      });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists. Please log in instead.',
      });
    }

    if (!getBrevoConfig()) {
      return res.status(500).json({
        success: false,
        message:
          'Email OTP service is not configured yet (set BREVO_API_KEY and EMAIL_FROM_ADDRESS in Backend/.env).',
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const otp = generateSixDigitOtp();
    const otpHash = await bcrypt.hash(otp, 10);

    await PendingUser.findOneAndUpdate(
      { email },
      {
        $set: {
          name,
          email,
          hashedPassword,
          otpHash,
          attempts: 0,
          createdAt: new Date(),
        },
      },
      { upsert: true, new: true }
    );

    try {
      await sendRegistrationOtpEmail({ to: email, name, otp });
    } catch (mailErr) {
      await PendingUser.deleteOne({ email }).catch(() => {});
      throw mailErr;
    }

    return res.status(200).json({
      success: true,
      message: 'Verification OTP sent to your email address.',
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/auth/register/verify-otp
 */
const verifyRegisterOtp = async (req, res, next) => {
  try {
    const email = String(req.body?.email || '')
      .trim()
      .toLowerCase();
    const otp = String(req.body?.otp || '').trim();

    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.',
      });
    }
    if (!/^\d{6}$/.test(otp)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid 6-digit OTP code.',
      });
    }

    const pending = await PendingUser.findOne({ email });
    if (!pending) {
      return res.status(400).json({
        success: false,
        message: 'OTP expired or not found. Please request a new code.',
      });
    }

    if (Date.now() - pending.createdAt.getTime() > OTP_TTL_MS) {
      await PendingUser.deleteOne({ _id: pending._id });
      return res.status(400).json({
        success: false,
        message: 'OTP has expired. Please request a new verification code.',
      });
    }

    if (pending.attempts >= MAX_OTP_ATTEMPTS) {
      await PendingUser.deleteOne({ _id: pending._id });
      return res.status(429).json({
        success: false,
        message: 'Maximum OTP attempts exceeded. Please request a new OTP.',
      });
    }

    const isOtpValid = await bcrypt.compare(otp, pending.otpHash);
    if (!isOtpValid) {
      pending.attempts += 1;
      if (pending.attempts >= MAX_OTP_ATTEMPTS) {
        await PendingUser.deleteOne({ _id: pending._id });
        return res.status(429).json({
          success: false,
          message: 'Maximum OTP attempts exceeded. Please register again for a new OTP.',
        });
      }
      await pending.save();
      return res.status(400).json({
        success: false,
        message: 'Invalid OTP code. Please check your email and try again.',
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      await PendingUser.deleteOne({ _id: pending._id });
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists. Please log in instead.',
      });
    }

    const user = await User.create({
      name: pending.name,
      email: pending.email,
      password: pending.hashedPassword,
      isEmailVerified: true,
    });

    await PendingUser.deleteOne({ _id: pending._id });

    return respondWithAuth(res, 201, user);
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/auth/login
 * Hardened against account enumeration with generic errors & rate limiting.
 */
const login = async (req, res, next) => {
  try {
    const email = String(req.body?.email || '')
      .trim()
      .toLowerCase();
    const password = String(req.body?.password || '');

    if (!EMAIL_REGEX.test(email) || !password) {
      return res.status(400).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user || !user.password) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    return respondWithAuth(res, 200, user);
  } catch (err) {
    next(err);
  }
};

/**
 * Auth middleware for protected routes
 */
const protect = async (req, res, next) => {
  try {
    const authHeader = String(req.headers?.authorization || '');
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please log in.',
      });
    }

    const decoded = jwt.verify(token, getJwtSecret());
    const user = await User.findById(decoded.userId);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User account not found. Please log in again.',
      });
    }

    req.user = user;
    return next();
  } catch {
    return res.status(401).json({
      success: false,
      message: 'Session expired or invalid token. Please log in again.',
    });
  }
};

/**
 * GET /api/auth/me
 */
const getMe = async (req, res, next) => {
  try {
    const access = await syncUserAccess(req.user);
    return res.status(200).json({
      success: true,
      user: formatUser(req.user, access),
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  googleAuth,
  sendRegisterOtp,
  verifyRegisterOtp,
  login,
  protect,
  getMe,
};
