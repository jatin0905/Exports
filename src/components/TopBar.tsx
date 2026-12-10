import { useState, useRef, useEffect } from 'react';
import { User } from 'firebase/auth';
import { Menu, X, LogOut, UserCircle2 } from 'lucide-react';
import { AppSection } from '../types/training';

interface TopBarProps {
  activeSection: AppSection;
  onNavigate: (section: AppSection) => void;
  user: User | null;
  authLoading: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  onOpenProfile: () => void;
}

const NAV_ITEMS: Array<{ id: AppSection; label: string }> = [
  { id: 'overview', label: 'Courses' },
  { id: 'booking', label: 'Book Training' },
  { id: 'modules', label: 'Video Modules' },
  { id: 'certifications', label: 'Certifications' },
];

export function TopBar({
  activeSection,
  onNavigate,
  user,
  authLoading,
  onSignIn,
  onSignOut,
  onOpenProfile,
}: TopBarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const firstName = user?.displayName?.split(' ')[0] || 'Account';

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#e8e3dc]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[76px] flex items-center justify-between gap-8">
        {/* Zone 1: Peak Learning Hub Logo Mark */}
        <button
          type="button"
          onClick={() => {
            onNavigate('overview');
            setMobileMenuOpen(false);
          }}
          aria-label="Peak Learning Hub Home"
          className="flex items-center shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b84316] rounded-md py-1"
        >
          <img
            src="/assets/aistudio/image_3ac74c9c.png"
            alt="Peak Learning Hub"
            className="h-12 sm:h-13 w-auto object-contain mix-blend-multiply"
          />
        </button>

        {/* Zone 2: 4 clean single-line navigation links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-8 text-sm font-medium text-[#5a5550]"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`py-1.5 transition-colors whitespace-nowrap shrink-0 border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b84316] ${
                  isActive
                    ? 'text-[#171514] border-[#b84316]'
                    : 'border-transparent hover:text-[#171514] hover:border-[#d6cfc7]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          {user ? (
            <div ref={accountRef} className="relative">
              <button
                type="button"
                onClick={() => setAccountMenuOpen((prev) => !prev)}
                className="px-4 py-2 text-sm font-medium text-[#171514] bg-[#f4f1ec] hover:bg-[#eae4dc] rounded-lg transition-colors whitespace-nowrap shrink-0 max-w-[160px] truncate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b84316]"
              >
                {firstName}
              </button>
              {accountMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white border border-[#e6e0d8] rounded-xl shadow-lg py-1.5 z-50">
                  <div className="px-3.5 py-2 border-b border-[#f0ece6]">
                    <p className="text-sm font-medium text-[#171514] truncate">
                      {user.displayName || 'Healthcare Professional'}
                    </p>
                    <p className="text-xs text-[#6b6661] truncate">{user.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setAccountMenuOpen(false);
                      onOpenProfile();
                    }}
                    className="w-full px-3.5 py-2 text-left text-sm text-[#3f3b37] hover:bg-[#faf8f5] flex items-center gap-2.5"
                  >
                    <UserCircle2 className="w-4 h-4 text-[#6b6661]" />
                    Professional Profile
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAccountMenuOpen(false);
                      onSignOut();
                    }}
                    className="w-full px-3.5 py-2 text-left text-sm text-[#3f3b37] hover:bg-[#faf8f5] flex items-center gap-2.5"
                  >
                    <LogOut className="w-4 h-4 text-[#6b6661]" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              disabled={authLoading}
              onClick={onSignIn}
              className="px-4 py-2.5 text-xs sm:text-sm font-medium text-white bg-[#171514] hover:bg-[#b84316] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b84316] focus-visible:ring-offset-2"
            >
              {authLoading ? 'Signing In...' : 'Learner Sign In'}
            </button>
          )}

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden p-2 text-[#3f3b37] hover:text-[#171514] rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b84316]"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="md:hidden border-t border-[#e8e3dc] bg-white px-4 py-3 space-y-1"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onNavigate(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#fdf4f0] text-[#b84316]'
                    : 'text-[#3f3b37] hover:bg-[#faf8f5]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
}
