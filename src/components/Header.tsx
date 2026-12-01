import React, { useEffect, useState } from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';

interface HeaderProps {
  hasActivities: boolean;
  activeSection: string;
  isDark: boolean;
  onToggleTheme: () => void;
  lang: 'ko' | 'en';
  onToggleLang: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  hasActivities,
  activeSection,
  isDark,
  onToggleTheme,
  lang,
  onToggleLang,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { id: 'about', label: 'About', href: '#about' },
    { id: 'publications', label: 'Publications', href: '#publications' },
    { id: 'research', label: 'Research', href: '#research' },
    { id: 'skills', label: 'Skills', href: '#skills' },
    ...(hasActivities ? [{ id: 'activities', label: 'Activities', href: '#activities' }] : []),
    { id: 'contact', label: 'Contact', href: '#contact' },
  ];

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  const handleLinkClick = () => {
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 dark:bg-[#1C1C1D]/95 backdrop-blur-sm border-b border-[#E5E7EB] dark:border-[#2E2E30] transition-colors duration-150">
      <div className="max-w-[860px] mx-auto px-5 sm:px-8 h-14 flex items-center justify-between gap-6">
        {/* Left: Researcher Name (al-folio Bold + Light lockup) */}
        <a
          href="#about"
          className="text-base sm:text-[17px] tracking-tight text-[#111827] dark:text-[#E5E7EB] hover:text-[#B509AC] dark:hover:text-[#2698BA] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B509AC] dark:focus-visible:ring-[#2698BA] rounded-sm"
        >
          <span className="font-bold">Jinyong</span>{' '}
          <span className="font-light">Kim</span>
        </a>

        {/* Right: Minimal Text Navigation + Language & Theme Toggles */}
        <div className="flex items-center gap-4 sm:gap-5 shrink-0">
          <nav
            aria-label={lang === 'ko' ? '주 메뉴' : 'Main navigation'}
            className="hidden md:flex items-center gap-6 text-sm"
          >
            {navLinks.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  className={`py-1 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B509AC] dark:focus-visible:ring-[#2698BA] rounded-sm ${
                    isActive
                      ? 'font-medium text-[#B509AC] dark:text-[#2698BA]'
                      : 'font-normal text-[#4B5563] dark:text-[#9CA3AF] hover:text-[#B509AC] dark:hover:text-[#2698BA]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}

            {/* =================================================================
             * [CV (PDF) 링크 - 추후 활성화용 주석 블록]
             * 1. public 폴더에 이력서 PDF 파일(예: public/Jinyong_Kim_CV.pdf)을 추가하세요.
             * 2. 아래 주석을 해제하면 우측 메뉴에 CV 링크가 즉시 나타납니다.
             * =================================================================
            <a
              href="/Jinyong_Kim_CV.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="py-1 font-normal text-[#4B5563] dark:text-[#9CA3AF] hover:text-[#B509AC] dark:hover:text-[#2698BA] transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              CV
            </a>
            */}
          </nav>

          <div className="flex items-center gap-1.5">
            {/* Language Toggle Button (KO / EN) */}
            <button
              type="button"
              onClick={onToggleLang}
              aria-label={lang === 'ko' ? 'Switch to English' : '한국어로 전환'}
              title={lang === 'ko' ? 'Switch to English' : '한국어로 전환'}
              className="inline-flex items-center gap-1 px-2 h-8 rounded-sm border border-[#E5E7EB] dark:border-[#2E2E30] text-[11px] font-mono-academic tracking-tight text-[#6B7280] dark:text-[#9CA3AF] hover:border-[#B509AC] dark:hover:border-[#2698BA] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B509AC] dark:focus-visible:ring-[#2698BA]"
            >
              <span
                className={
                  lang === 'ko'
                    ? 'font-semibold text-[#B509AC] dark:text-[#2698BA]'
                    : 'opacity-65'
                }
              >
                KO
              </span>
              <span className="opacity-40" aria-hidden="true">
                /
              </span>
              <span
                className={
                  lang === 'en'
                    ? 'font-semibold text-[#B509AC] dark:text-[#2698BA]'
                    : 'opacity-65'
                }
              >
                EN
              </span>
            </button>

            {/* Theme Toggle Button (Sun / Moon) */}
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={
                lang === 'ko'
                  ? isDark
                    ? '라이트 모드로 전환'
                    : '다크 모드로 전환'
                  : isDark
                  ? 'Switch to light mode'
                  : 'Switch to dark mode'
              }
              title={
                lang === 'ko'
                  ? isDark
                    ? '라이트 모드로 전환'
                    : '다크 모드로 전환'
                  : isDark
                  ? 'Switch to light mode'
                  : 'Switch to dark mode'
              }
              className="inline-flex items-center justify-center w-8 h-8 rounded-sm text-[#4B5563] dark:text-[#9CA3AF] hover:text-[#B509AC] dark:hover:text-[#2698BA] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B509AC] dark:focus-visible:ring-[#2698BA]"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Mobile Hamburger Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={
                lang === 'ko'
                  ? mobileMenuOpen
                    ? '메뉴 닫기'
                    : '메뉴 열기'
                  : mobileMenuOpen
                  ? 'Close menu'
                  : 'Open menu'
              }
              className="md:hidden inline-flex items-center justify-center w-8 h-8 rounded-sm text-[#111827] dark:text-[#E5E7EB] hover:text-[#B509AC] dark:hover:text-[#2698BA] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B509AC] dark:focus-visible:ring-[#2698BA]"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label={lang === 'ko' ? '모바일 주 메뉴' : 'Mobile navigation'}
          className="md:hidden border-t border-[#E5E7EB] dark:border-[#2E2E30] bg-white dark:bg-[#1C1C1D] px-5 py-3"
        >
          <ul className="max-w-[860px] mx-auto flex flex-col gap-1">
            {navLinks.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <li key={item.href}>
                  <a
                    href={item.href}
                    onClick={handleLinkClick}
                    className={`block py-2 text-sm transition-colors duration-150 ${
                      isActive
                        ? 'font-medium text-[#B509AC] dark:text-[#2698BA]'
                        : 'text-[#4B5563] dark:text-[#9CA3AF] hover:text-[#B509AC] dark:hover:text-[#2698BA]'
                    }`}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
            {/* [모바일 CV 링크 - 추후 파일 준비 시 주석 해제]
            <li>
              <a
                href="/Jinyong_Kim_CV.pdf"
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleLinkClick}
                className="block py-2 text-sm text-[#4B5563] dark:text-[#9CA3AF] hover:text-[#B509AC] dark:hover:text-[#2698BA]"
              >
                CV (PDF)
              </a>
            </li>
            */}
          </ul>
        </nav>
      )}
    </header>
  );
};
