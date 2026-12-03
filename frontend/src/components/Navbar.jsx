import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  ShoppingCart,
  X,
  Menu,
} from 'lucide-react';

export default function Navbar({
  searchQuery,
  onSearchChange,
  cartCount,
  onOpenCart,
  onOpenLogin,
  onNavigate,
  currentPath = '/',
  authUser = null,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    onNavigate?.('/courses');
  };

  const navLinks = [
    { label: 'Courses', target: '/courses' },
    ...(authUser?.role === 'admin' ? [{ label: 'Admin', target: '/admin' }] : []),
  ];

  const handleNavClick = (e, target) => {
    setMobileMenuOpen(false);
    if (target === '/admin') {
      e.stopPropagation();
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      return;
    }
    e.preventDefault();
    onNavigate?.(target);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white border-b border-[#e5e5e5] shadow-xs">
      <div className="w-full max-w-[1720px] mx-auto px-5 sm:px-8 lg:px-14">
        <div className="h-16 sm:h-[76px] flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <a
            href="/"
            onClick={(e) => handleNavClick(e, '/')}
            className="inline-flex items-center shrink-0 focus:outline-none"
          >
            <span className="h-12 sm:h-14 md:h-[60px] inline-flex items-center rounded-md overflow-hidden bg-white">
              <img
                src="/zin-logo.png"
                alt="Zinmatt Courses"
                className="h-full w-auto object-contain"
              />
            </span>
          </a>

          {/* Center Search Bar (Desktop) */}
          <form
            onSubmit={handleSearchSubmit}
            className="hidden md:flex flex-1 max-w-md mx-4"
            role="search"
          >
            <div className="relative w-full">
              <Search className="w-4 h-4 text-[#525252] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search days, topics, mentors..."
                aria-label="Search program days, topics, and mentors"
                className="w-full font-body text-sm text-black placeholder-[#525252] bg-[#f8f8f8] border border-[#e5e5e5] rounded-full pl-10 pr-9 py-2 focus:outline-none focus:border-[#ff6100] focus:bg-white transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#525252] hover:text-black cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </form>

          {/* Right Navigation, Cart & Login */}
          <div className="flex items-center gap-3 sm:gap-5">
            <nav className="hidden lg:flex items-center gap-6" aria-label="Primary Navigation">
              {navLinks.map((link) => {
                const isActive = currentPath === link.target;
                return (
                  <Link
                    key={link.target}
                    to={link.target}
                    onClick={(e) => handleNavClick(e, link.target)}
                    className={`font-body text-sm font-semibold transition-colors ${
                      isActive
                        ? 'text-[#ff6100]'
                        : 'text-[#111111] hover:text-[#ff6100]'
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            {/* Cart Button */}
            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Open cart with ${cartCount} items`}
              className="relative p-2 rounded-lg border border-[#e5e5e5] bg-white text-black hover:border-[#ff6100] hover:text-[#ff6100] transition-colors cursor-pointer"
            >
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="font-body absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-[#ff6100] text-white text-[11px] font-bold flex items-center justify-center leading-none">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Login CTA */}
            <button
              type="button"
              onClick={() => onOpenLogin?.()}
              className="hidden sm:inline-flex items-center justify-center font-body text-sm font-semibold bg-[#ff6100] hover:bg-[#e55700] text-white px-5 py-2 rounded-lg transition-colors cursor-pointer"
            >
              {authUser ? authUser.name?.split(' ')[0] || 'Account' : 'Login'}
            </button>

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="lg:hidden p-2 rounded-lg border border-[#e5e5e5] text-black hover:border-[#ff6100] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Search & Dropdown Menu */}
        <div className="md:hidden pb-3">
          <form onSubmit={handleSearchSubmit} role="search">
            <div className="relative w-full">
              <Search className="w-4 h-4 text-[#525252] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search days, topics, mentors..."
                aria-label="Search program days, topics, and mentors"
                className="w-full font-body text-sm text-black placeholder-[#525252] bg-[#f8f8f8] border border-[#e5e5e5] rounded-full pl-10 pr-9 py-2 focus:outline-none focus:border-[#ff6100] focus:bg-white transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#525252] hover:text-black cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </form>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[#e5e5e5] py-3 space-y-2">
            {navLinks.map((link) => {
              const isActive = currentPath === link.target;
              return (
                <Link
                  key={link.target}
                  to={link.target}
                  onClick={(e) => handleNavClick(e, link.target)}
                  className={`block font-body text-sm font-semibold py-1.5 ${
                    isActive
                      ? 'text-[#ff6100]'
                      : 'text-[#111111] hover:text-[#ff6100]'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenLogin?.();
              }}
              className="sm:hidden w-full font-body text-sm font-semibold bg-[#ff6100] hover:bg-[#e55700] text-white px-4 py-2.5 rounded-lg transition-colors cursor-pointer"
            >
              {authUser ? authUser.name?.split(' ')[0] || 'Account' : 'Login'}
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
