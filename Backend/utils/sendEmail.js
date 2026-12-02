const BREVO_ENDPOINT = 'https://api.brevo.com/v3/smtp/email';

const getBrevoConfig = () => {
  const apiKey = String(process.env.BREVO_API_KEY || '').trim();
  const fromAddress = String(process.env.EMAIL_FROM_ADDRESS || '').trim();
  const fromName = String(process.env.EMAIL_FROM_NAME || 'Zinmatt Courses').trim() || 'Zinmatt Courses';

  if (!apiKey || !fromAddress) {
    return null;
  }

  return { apiKey, fromAddress, fromName };
};

const escapeHtml = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

/**
 * Send a transactional email via Brevo v3 SMTP/Email REST API.
 * @param {{ toEmail: string, toName?: string, subject: string, htmlContent: string, textContent?: string }} options
 */
const sendBrevoEmail = async ({ toEmail, toName, subject, htmlContent, textContent }) => {
  const config = getBrevoConfig();
  if (!config) {
    const err = new Error(
      'Email service is not configured yet (set BREVO_API_KEY and EMAIL_FROM_ADDRESS in Backend/.env).'
    );
    err.statusCode = 500;
    throw err;
  }

  const payload = {
    sender: {
      name: config.fromName,
      email: config.fromAddress,
    },
    to: [
      {
        email: toEmail,
        name: toName || toEmail,
      },
    ],
    subject,
    htmlContent,
  };

  if (textContent) {
    payload.textContent = textContent;
  }

  const response = await fetch(BREVO_ENDPOINT, {
    method: 'POST',
    headers: {
      accept: 'application/json',
      'content-type': 'application/json',
      'api-key': config.apiKey,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errBody = await response.json().catch(() => ({}));
    const errMsg =
      errBody.message || errBody.code || `Brevo email API failed with status ${response.status}`;
    const err = new Error(`Unable to send email: ${errMsg}`);
    err.statusCode = 502;
    throw err;
  }

  return response.json().catch(() => ({}));
};

const buildOtpEmailTemplate = ({ name, otp }) => {
  const safeName = escapeHtml(name || 'Learner');
  const safeOtp = escapeHtml(otp);

  return `
    <div style="background:#f8f8f8;padding:24px 12px;font-family:'Inter',Arial,Helvetica,sans-serif;color:#000000;">
      <div style="max-width:480px;margin:0 auto;background:#ffffff;border:1px solid #e5e5e5;border-radius:14px;overflow:hidden;">
        <div style="background:#000000;padding:18px 24px;border-bottom:3px solid #ff6100;">
          <h1 style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:18px;font-weight:700;color:#ffffff;">
            Zinmatt <span style="color:#ff6100;">Courses</span>
          </h1>
        </div>
        <div style="padding:24px;">
          <h2 style="margin:0 0 10px;font-family:Arial,Helvetica,sans-serif;font-size:20px;font-weight:700;color:#000000;">
            Verify Your Email Address
          </h2>
          <p style="margin:0 0 18px;font-size:14px;line-height:1.5;color:#525252;">
            Hi <strong style="color:#000000;">${safeName}</strong>, use the 6-digit verification code below to finish creating your Zinmatt Courses account:
          </p>
          <div style="background:#f8f8f8;border:1.5px solid #ff6100;border-radius:10px;padding:16px;text-align:center;font-family:Arial,Helvetica,sans-serif;font-size:30px;font-weight:700;letter-spacing:8px;color:#ff6100;">
            ${safeOtp}
          </div>
          <p style="margin:18px 0 0;font-size:12px;line-height:1.5;color:#525252;">
            This verification code expires in <strong style="color:#000000;">10 minutes</strong>. Never share this code with anyone.
          </p>
        </div>
      </div>
    </div>
  `;
};

const buildCourseConfirmationEmailTemplate = ({
  fullName,
  courseTitle,
  amount,
  orderId,
  paymentId,
  ctaUrl,
}) => {
  const safeName = escapeHtml(fullName || 'Learner');
  const safeCourseTitle = escapeHtml(courseTitle);
  const safeAmount = escapeHtml(Number(amount || 0).toLocaleString('en-IN'));
  const safeOrderId = escapeHtml(orderId);
  const safePaymentId = escapeHtml(paymentId);
  const safeCtaUrl = escapeHtml(ctaUrl);

  return `
    <div style="background:#f8f8f8;padding:24px 12px;font-family:'Inter',Arial,Helvetica,sans-serif;color:#000000;">
      <div style="max-width:520px;margin:0 auto;background:#ffffff;border:1px solid #e5e5e5;border-radius:14px;overflow:hidden;">
        <div style="background:#000000;padding:18px 24px;border-bottom:3px solid #ff6100;">
          <h1 style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:18px;font-weight:700;color:#ffffff;">
            Zinmatt <span style="color:#ff6100;">Courses</span>
          </h1>
        </div>
        <div style="padding:24px;">
          <span style="display:inline-block;background:#ff6100;color:#ffffff;font-size:11px;font-weight:700;letter-spacing:0.6px;text-transform:uppercase;padding:4px 10px;border-radius:999px;">
            Enrollment Confirmed
          </span>
          <h2 style="margin:12px 0 8px;font-family:Arial,Helvetica,sans-serif;font-size:21px;font-weight:700;color:#000000;">
            Course Confirmed &mdash; Welcome to Zinmatt Courses
          </h2>
          <p style="margin:0 0 18px;font-size:14px;line-height:1.5;color:#525252;">
            Hi <strong style="color:#000000;">${safeName}</strong>, thank you for enrolling! Your course access is now active.
          </p>

          <table role="presentation" style="width:100%;border-collapse:collapse;background:#f8f8f8;border:1px solid #e5e5e5;border-radius:10px;overflow:hidden;font-size:13px;">
            <tr>
              <td style="padding:10px 14px;color:#525252;border-bottom:1px solid #e5e5e5;">Course / Program</td>
              <td style="padding:10px 14px;color:#000000;font-weight:700;text-align:right;border-bottom:1px solid #e5e5e5;">${safeCourseTitle}</td>
            </tr>
            <tr>
              <td style="padding:10px 14px;color:#525252;border-bottom:1px solid #e5e5e5;">Amount Paid</td>
              <td style="padding:10px 14px;color:#ff6100;font-weight:700;text-align:right;border-bottom:1px solid #e5e5e5;">&#8377;${safeAmount}</td>
            </tr>
            <tr>
              <td style="padding:10px 14px;color:#525252;border-bottom:1px solid #e5e5e5;">Order ID</td>
              <td style="padding:10px 14px;color:#000000;font-family:monospace;text-align:right;border-bottom:1px solid #e5e5e5;">${safeOrderId}</td>
            </tr>
            <tr>
              <td style="padding:10px 14px;color:#525252;">Payment ID</td>
              <td style="padding:10px 14px;color:#000000;font-family:monospace;text-align:right;">${safePaymentId}</td>
            </tr>
          </table>

          <div style="margin-top:22px;text-align:center;">
            <a href="${safeCtaUrl}" style="display:inline-block;background:#ff6100;color:#ffffff;text-decoration:none;font-family:'Inter',Arial,Helvetica,sans-serif;font-size:14px;font-weight:700;padding:12px 26px;border-radius:8px;">
              Start Learning Now &rarr;
            </a>
          </div>
        </div>
      </div>
    </div>
  `;
};

module.exports = {
  getBrevoConfig,
  sendBrevoEmail,
  buildOtpEmailTemplate,
  buildCourseConfirmationEmailTemplate,
};
