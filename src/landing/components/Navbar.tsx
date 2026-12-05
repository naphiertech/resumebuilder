import React, { useState } from 'react';
import { FileText, Menu, X, Sun, Moon, UploadCloud } from 'lucide-react';
import { LANDING_NAV_LINKS } from '../data/landingContent';
import { useResumeStore } from '../../features/resume/store/resumeStore';
import { LearnMoreChevron } from '../../components/ui/MotionPrimitives';

interface NavbarProps {
  onOpenEditor: () => void;
  onImportResume: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenEditor, onImportResume }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { theme, toggleTheme } = useResumeStore();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-gray-200/80 bg-background/90 backdrop-blur-md transition-colors select-none">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          <div className="w-7 h-7 rounded-lg bg-orange-600 text-white flex items-center justify-center font-bold text-xs shadow-sm">
            <FileText className="w-4 h-4" />
          </div>
          <span className="font-mono text-xs uppercase font-bold tracking-wider text-ink">
            Naphix Resume
          </span>
        </div>

        {/* Center Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-6">
          {LANDING_NAV_LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="text-xs font-medium text-gray-600 hover:text-ink transition-colors"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Right Action CTAs */}
        <div className="hidden sm:flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleTheme}
            title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} theme`}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
            className="t-icon-swap w-8 h-8 rounded-lg text-gray-500 hover:text-ink hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            data-state={theme === 'light' ? 'a' : 'b'}
          >
            <span className="t-icon" data-icon="a">
              <Moon className="w-4 h-4" />
            </span>
            <span className="t-icon" data-icon="b">
              <Sun className="w-4 h-4" />
            </span>
          </button>

          <button
            type="button"
            onClick={onImportResume}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-background hover:bg-gray-50 dark:hover:bg-gray-800 text-xs font-medium text-ink transition-[background-color,border-color,color,transform] duration-150 shadow-xs active:scale-[0.97]"
          >
            <UploadCloud className="w-3.5 h-3.5 text-orange-600" />
            <span>Import Resume</span>
          </button>

          <button
            type="button"
            onClick={onOpenEditor}
            className="t-learn inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-ink text-background text-xs font-medium hover:opacity-90 transition-[opacity,transform] duration-150 shadow-sm active:scale-[0.97]"
          >
            <span>Open Editor</span>
            <LearnMoreChevron />
          </button>
        </div>

        {/* Mobile Hamburger Button */}
        <div className="flex sm:hidden items-center gap-1.5">
          <button
            type="button"
            onClick={toggleTheme}
            title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} theme`}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
            className="t-icon-swap w-8 h-8 rounded-lg text-gray-500 hover:text-ink"
            data-state={theme === 'light' ? 'a' : 'b'}
          >
            <span className="t-icon" data-icon="a">
              <Moon className="w-4 h-4" />
            </span>
            <span className="t-icon" data-icon="b">
              <Sun className="w-4 h-4" />
            </span>
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="t-icon-swap w-8 h-8 rounded-lg text-gray-600 hover:text-ink"
            aria-label="Toggle menu"
            aria-expanded={mobileMenuOpen}
            data-state={mobileMenuOpen ? 'b' : 'a'}
          >
            <span className="t-icon" data-icon="a">
              <Menu className="w-5 h-5" />
            </span>
            <span className="t-icon" data-icon="b">
              <X className="w-5 h-5" />
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown via Grid Disclosure */}
      <div className="sm:hidden t-acc" data-open={mobileMenuOpen ? 'true' : 'false'}>
        <div className="t-acc-panel">
          <div className="t-acc-panel-inner">
            <div className="border-b border-gray-200 bg-background/98 px-4 py-4 space-y-3">
              <nav className="flex flex-col space-y-2.5">
                {LANDING_NAV_LINKS.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-ink py-1"
                  >
                    {link.label}
                  </a>
                ))}
              </nav>
              <div className="pt-2 border-t border-gray-100 dark:border-gray-800 space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onImportResume();
                  }}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-background text-ink text-xs font-semibold shadow-xs active:scale-[0.97] transition-transform duration-150"
                >
                  <UploadCloud className="w-4 h-4 text-orange-600" />
                  <span>Import Existing Resume</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenEditor();
                  }}
                  className="t-learn w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-orange-600 text-white text-xs font-semibold shadow-sm active:scale-[0.97] transition-transform duration-150"
                >
                  <span>Create From Scratch</span>
                  <LearnMoreChevron />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
