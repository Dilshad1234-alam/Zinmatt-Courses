import { MessageCircle } from 'lucide-react';
import { programDays } from '../data/coursesData';

export default function Footer({
  courses = programDays,
  onSelectDay,
  onOpenLogin,
  onOpenCounseling,
  onOpenLegal,
  onNavigate,
}) {
  const featuredDays = (courses.length > 0 ? courses : programDays).slice(0, 5);

  const handleNavClick = (e, target) => {
    e.preventDefault();
    onNavigate?.(target);
  };

  return (
    <footer className="bg-white border-t border-[#e5e5e5] text-black">
      <div className="w-full max-w-[1720px] mx-auto px-5 sm:px-8 lg:px-14 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Column 1: Brand Summary + WhatsApp Us CTA */}
          <div>
            <a
              href="#hero"
              onClick={(e) => handleNavClick(e, 'hero')}
              className="inline-flex items-center focus:outline-none"
            >
              <span className="h-14 sm:h-16 inline-flex items-center rounded-md overflow-hidden bg-white">
                <img
                  src="/zin-logo.png"
                  alt="Zinmatt Courses"
                  className="h-full w-auto object-contain"
                />
              </span>
            </a>

            <p className="font-body text-sm text-[#525252] mt-4 leading-relaxed">
              Practical 9-day digital business, creator, e-commerce, AI, freelancing, and coaching
              training built for learners across India.
            </p>

            <a
              href="https://wa.me/919999999999?text=Hi%20Zinmatt%20Courses%2C%20I%20want%20to%20learn%20more%20about%20the%209-day%20program."
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-2 font-body text-sm font-semibold bg-[#ff6100] hover:bg-[#e55700] text-white px-5 py-2.5 rounded-lg transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp Us</span>
            </a>
          </div>

          {/* Column 2: Program Highlights */}
          <div>
            <h4 className="font-heading font-bold text-sm uppercase tracking-wider text-black mb-4">
              9-Day Curriculum
            </h4>
            <ul className="space-y-2.5">
              {featuredDays.map((day) => (
                <li key={day.id}>
                  <button
                    type="button"
                    onClick={() => onSelectDay(day)}
                    className="font-body text-sm text-[#525252] hover:text-[#ff6100] transition-colors text-left cursor-pointer"
                  >
                    {day.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Platform */}
          <div>
            <h4 className="font-heading font-bold text-sm uppercase tracking-wider text-black mb-4">
              Platform
            </h4>
            <ul className="space-y-2.5">
              <li>
                <a
                  href="#bundle"
                  onClick={(e) => handleNavClick(e, 'bundle')}
                  className="font-body text-sm text-[#525252] hover:text-[#ff6100] transition-colors"
                >
                  Interactive 9-Day Showcase
                </a>
              </li>
              <li>
                <a
                  href="#courses"
                  onClick={(e) => handleNavClick(e, 'courses')}
                  className="font-body text-sm text-[#525252] hover:text-[#ff6100] transition-colors"
                >
                  All 9 Program Days
                </a>
              </li>
              <li>
                <a
                  href="#about"
                  onClick={(e) => handleNavClick(e, 'about')}
                  className="font-body text-sm text-[#525252] hover:text-[#ff6100] transition-colors"
                >
                  About Launchpad
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenLogin}
                  className="font-body text-sm text-[#525252] hover:text-[#ff6100] transition-colors cursor-pointer"
                >
                  Student Login
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenCounseling}
                  className="font-body text-sm text-[#525252] hover:text-[#ff6100] transition-colors cursor-pointer"
                >
                  Free Career Counseling
                </button>
              </li>
            </ul>
          </div>

          {/* Column 4: Legal & Support */}
          <div>
            <h4 className="font-heading font-bold text-sm uppercase tracking-wider text-black mb-4">
              Legal &amp; Support
            </h4>
            <ul className="space-y-2.5">
              <li>
                <button
                  type="button"
                  onClick={() => onOpenLegal('Privacy Policy')}
                  className="font-body text-sm text-[#525252] hover:text-[#ff6100] transition-colors cursor-pointer"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenLegal('Terms of Use')}
                  className="font-body text-sm text-[#525252] hover:text-[#ff6100] transition-colors cursor-pointer"
                >
                  Terms of Use
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenLegal('Refund Policy')}
                  className="font-body text-sm text-[#525252] hover:text-[#ff6100] transition-colors cursor-pointer"
                >
                  Refund Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenCounseling}
                  className="font-body text-sm text-[#525252] hover:text-[#ff6100] transition-colors cursor-pointer"
                >
                  Contact Support
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="mt-12 pt-6 border-t border-[#e5e5e5] flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="font-body text-xs sm:text-sm text-[#525252]">
            &copy; 2026 Zinmatt Courses. All rights reserved.
          </p>

          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => onOpenLegal('Privacy Policy')}
              className="font-body text-xs text-[#525252] hover:text-[#ff6100] transition-colors cursor-pointer"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => onOpenLegal('Terms of Use')}
              className="font-body text-xs text-[#525252] hover:text-[#ff6100] transition-colors cursor-pointer"
            >
              Terms of Use
            </button>
            <button
              type="button"
              onClick={() => onOpenLegal('Refund Policy')}
              className="font-body text-xs text-[#525252] hover:text-[#ff6100] transition-colors cursor-pointer"
            >
              Refund Policy
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
