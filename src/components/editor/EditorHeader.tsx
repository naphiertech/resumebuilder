import React, { useEffect, useState, useRef } from 'react';
import { 
  Undo2, 
  Redo2, 
  RotateCcw, 
  Trash2, 
  Sun, 
  Moon, 
  Maximize2, 
  Download, 
  CheckCircle2, 
  FileText,
  MoreVertical,
  ChevronLeft,
  ChevronDown,
  LayoutTemplate,
  Check,
  UploadCloud,
  Sparkles
} from 'lucide-react';
import { useResumeStore } from '../../features/resume/store/resumeStore';
import { useJobMatchStore } from '../../features/jobMatch/store/jobMatchStore';
import { TEMPLATE_LIST, getTemplate } from '../../templates/registry';
import { Button } from '../ui/Button';
import { usePresence } from '../ui/usePresence';
import { TextStateSwap } from '../ui/MotionPrimitives';

interface EditorHeaderProps {
  onNavigateHome?: () => void;
}

export const EditorHeader: React.FC<EditorHeaderProps> = ({ onNavigateHome }) => {
  const {
    canUndo,
    canRedo,
    undo,
    redo,
    resetToSample,
    clearAll,
    isSaved,
    activeTemplateId,
    setActiveTemplate,
    theme,
    toggleTheme,
    focusMode,
    toggleFocusMode,
    setExportModalOpen,
    setImportModalOpen,
  } = useResumeStore();

  const activeTemplate = getTemplate(activeTemplateId);

  const [isTemplateMenuOpen, setIsTemplateMenuOpen] = useState(false);
  const { isMounted: isTemplateMenuMounted, stateClassName: templateMenuStateClass } = usePresence(
    isTemplateMenuOpen,
    150
  );
  const templateMenuRef = useRef<HTMLDivElement>(null);

  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const { isMounted: isMoreMenuMounted, stateClassName: moreMenuStateClass } = usePresence(
    isMoreMenuOpen,
    150
  );
  const moreMenuRef = useRef<HTMLDivElement>(null);

  // Close dropdown menus on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target as Node)) {
        setIsMoreMenuOpen(false);
      }
      if (templateMenuRef.current && !templateMenuRef.current.contains(e.target as Node)) {
        setIsTemplateMenuOpen(false);
      }
    };
    if (isMoreMenuOpen || isTemplateMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isMoreMenuOpen, isTemplateMenuOpen]);

  // Keyboard shortcut listener for Ctrl+Z, Ctrl+Y, Ctrl+Shift+Z, Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isCtrlOrMeta = e.ctrlKey || e.metaKey;

      if (isCtrlOrMeta && e.key.toLowerCase() === 'z') {
        if (e.shiftKey) {
          e.preventDefault();
          if (canRedo) redo();
        } else {
          e.preventDefault();
          if (canUndo) undo();
        }
      } else if (isCtrlOrMeta && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        if (canRedo) redo();
      } else if (e.key === 'Escape') {
        if (focusMode) toggleFocusMode(false);
        if (isMoreMenuOpen) setIsMoreMenuOpen(false);
        if (isTemplateMenuOpen) setIsTemplateMenuOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [canUndo, canRedo, undo, redo, focusMode, toggleFocusMode, isMoreMenuOpen, isTemplateMenuOpen]);

  return (
    <header className="h-13 sm:h-14 border-b border-gray-200 bg-background/95 backdrop-blur px-2.5 sm:px-4 flex items-center justify-between gap-1.5 sm:gap-3 sticky top-0 z-30 select-none pt-safe">
      {/* Brand & Document Status */}
      <div className="flex items-center gap-1.5 sm:gap-3 min-w-0 shrink">
        {onNavigateHome && (
          <button
            type="button"
            onClick={onNavigateHome}
            title="Back to Landing Page"
            className="flex items-center gap-1 text-gray-500 hover:text-ink text-xs font-medium py-1 px-1.5 -ml-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Home</span>
          </button>
        )}

        <div
          className={`flex items-center gap-1.5 sm:gap-2 ${onNavigateHome ? 'cursor-pointer' : ''}`}
          onClick={onNavigateHome}
        >
          <div className="w-6 h-6 rounded-md bg-orange-600 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-xs">
            <FileText className="w-3.5 h-3.5" />
          </div>
          <span className="font-mono text-xs uppercase font-bold tracking-wider text-ink truncate hidden md:inline">
            Resume Editor
          </span>
        </div>

        {/* Separator */}
        <div className="h-4 w-[1px] bg-gray-200 hidden sm:block" />

        {/* Real-time Status Badge with TextStateSwap */}
        <div className="flex items-center gap-1 text-[10px] sm:text-[11px] font-mono text-gray-500 min-w-0">
          <CheckCircle2 className="w-3 h-3 text-green-600 shrink-0" />
          <TextStateSwap
            text={isSaved ? 'Auto-Saved' : 'Saving...'}
            className="truncate hidden xs:inline"
          />
        </div>

        {/* Resume Format Switcher */}
        <div className="relative ml-0.5 sm:ml-1" ref={templateMenuRef}>
          <button
            type="button"
            onClick={() => setIsTemplateMenuOpen((prev) => !prev)}
            aria-haspopup="menu"
            aria-expanded={isTemplateMenuOpen}
            title={`Resume Format: ${activeTemplate.name}`}
            className="h-7 px-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50/80 dark:bg-gray-800/60 hover:border-gray-300 dark:hover:border-gray-600 text-[11px] font-mono text-ink flex items-center gap-1.5 transition-colors active:scale-[0.98]"
          >
            <LayoutTemplate className="w-3.5 h-3.5 text-orange-600 shrink-0" />
            <span className="truncate max-w-[84px] sm:max-w-[140px]">{activeTemplate.shortName}</span>
            <ChevronDown className="w-3 h-3 text-gray-400 shrink-0" />
          </button>

          {isTemplateMenuMounted ? (
            <div
              role="menu"
              data-origin="top-left"
              className={`t-dropdown ${templateMenuStateClass} absolute left-0 top-full mt-1.5 w-72 bg-background border border-gray-200 rounded-xl shadow-bryl-card p-1.5 z-50 space-y-1`}
            >
              <div className="px-2 py-1">
                <span className="micro-label block">Resume Format</span>
              </div>
              {TEMPLATE_LIST.map((tmpl) => {
                const isSelected = tmpl.id === activeTemplateId;
                return (
                  <button
                    key={tmpl.id}
                    type="button"
                    role="menuitemradio"
                    aria-checked={isSelected}
                    onClick={() => {
                      setActiveTemplate(tmpl.id);
                      setIsTemplateMenuOpen(false);
                    }}
                    className={`w-full text-left p-2 rounded-lg border transition-colors flex items-start gap-2.5 ${
                      isSelected
                        ? 'border-orange-500/60 bg-orange-50/50 dark:bg-orange-950/25'
                        : 'border-transparent hover:bg-gray-100/80 dark:hover:bg-gray-800/60'
                    }`}
                  >
                    <div className="mt-0.5 w-4 h-4 rounded-full flex items-center justify-center shrink-0">
                      {isSelected ? (
                        <Check className="w-3.5 h-3.5 text-orange-600" />
                      ) : (
                        <span className="w-2 h-2 rounded-full bg-gray-300 dark:bg-gray-600" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-semibold text-ink">{tmpl.name}</span>
                        {tmpl.id === 'professional-standard' ? (
                          <span className="font-mono text-[9px] uppercase px-1.5 py-0.5 rounded bg-orange-100 dark:bg-orange-950/50 text-orange-700 dark:text-orange-300 font-semibold">
                            2×2 + Refs
                          </span>
                        ) : null}
                      </div>
                      <p className="text-[11px] text-gray-500 mt-0.5 leading-snug">
                        {tmpl.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>
      </div>

      {/* Center Editing Toolbar: Undo, Redo, Import, Reset Sample, Clear */}
      <div className="flex items-center gap-0.5 sm:gap-1">
        <Button
          variant="ghost"
          size="xs"
          disabled={!canUndo}
          onClick={undo}
          title="Undo (Ctrl+Z)"
          className="h-7 w-7 p-0 text-gray-500 disabled:opacity-30 hover:text-ink"
        >
          <Undo2 className="w-3.5 h-3.5" />
        </Button>

        <Button
          variant="ghost"
          size="xs"
          disabled={!canRedo}
          onClick={redo}
          title="Redo (Ctrl+Y)"
          className="h-7 w-7 p-0 text-gray-500 disabled:opacity-30 hover:text-ink"
        >
          <Redo2 className="w-3.5 h-3.5" />
        </Button>

        <div className="h-4 w-[1px] bg-gray-200 mx-0.5 sm:mx-1 hidden sm:block" />

        {/* Import Resume Button */}
        <Button
          variant="ghost"
          size="xs"
          onClick={() => setImportModalOpen(true)}
          title="Import Existing Resume (PDF / DOCX)"
          className="h-7 px-2 text-[11px] text-gray-600 hover:text-orange-600 hidden sm:flex items-center gap-1"
          icon={<UploadCloud className="w-3.5 h-3.5 text-orange-600" />}
        >
          Import
        </Button>

        {/* Job Match AI Button */}
        <Button
          variant="ghost"
          size="xs"
          onClick={() => useJobMatchStore.getState().setIsOpen(true)}
          title="Analyze Resume against Job Description with Gemini AI"
          className="h-7 px-2 text-[11px] text-orange-700 dark:text-orange-300 hover:text-orange-600 hidden md:flex items-center gap-1 font-semibold bg-orange-50/80 dark:bg-orange-950/40 border border-orange-200/80 dark:border-orange-900/60 rounded-md"
          icon={<Sparkles className="w-3.5 h-3.5 text-orange-600 dark:text-orange-400" />}
        >
          Job Match
        </Button>

        {/* Desktop Revert / Clear */}
        <Button
          variant="ghost"
          size="xs"
          onClick={() => {
            if (window.confirm('Reset resume to the default template sample? Current unsaved changes will be replaced.')) {
              resetToSample();
            }
          }}
          title="Reset to Template Sample"
          className="h-7 px-2 text-[11px] text-gray-500 hover:text-ink hidden lg:flex"
          icon={<RotateCcw className="w-3 h-3" />}
        >
          Reset Sample
        </Button>

        <Button
          variant="ghost"
          size="xs"
          onClick={() => {
            if (window.confirm('Clear all resume fields? This cannot be undone except via Undo history.')) {
              clearAll();
            }
          }}
          title="Clear All Fields"
          className="h-7 w-7 p-0 text-gray-400 hover:text-red-500 hidden lg:flex"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </Button>
      </div>

      {/* Right side controls: More Menu (Mobile), Theme, Focus, Export */}
      <div className="flex items-center gap-1 sm:gap-2 shrink-0">
        {/* Compact Mobile More Actions Menu (Job Match, Import, Reset, Clear, Focus) */}
        <div className="relative lg:hidden" ref={moreMenuRef}>
          <Button
            variant="ghost"
            size="xs"
            onClick={() => setIsMoreMenuOpen(!isMoreMenuOpen)}
            title="More actions"
            aria-label="More options"
            aria-expanded={isMoreMenuOpen}
            className="h-8 w-8 p-0 text-gray-500 hover:text-ink"
          >
            <MoreVertical className="w-4 h-4" />
          </Button>

          {isMoreMenuMounted && (
            <div
              data-origin="top-right"
              className={`t-dropdown ${moreMenuStateClass} absolute right-0 top-full mt-1.5 w-48 bg-background border border-gray-200 rounded-xl shadow-bryl-card py-1 z-50`}
            >
              <button
                type="button"
                onClick={() => {
                  setIsMoreMenuOpen(false);
                  useJobMatchStore.getState().setIsOpen(true);
                }}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs text-left text-ink hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors font-medium"
              >
                <Sparkles className="w-3.5 h-3.5 text-orange-600" />
                <span>Job Match (Gemini AI)</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsMoreMenuOpen(false);
                  setImportModalOpen(true);
                }}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs text-left text-ink hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors font-medium"
              >
                <UploadCloud className="w-3.5 h-3.5 text-orange-600" />
                <span>Import Resume (PDF/DOCX)</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsMoreMenuOpen(false);
                  toggleFocusMode();
                }}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs text-left text-ink hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                <Maximize2 className="w-3.5 h-3.5 text-gray-400" />
                <span>{focusMode ? 'Exit Focus' : 'Focus Preview'}</span>
              </button>

              <div className="h-[1px] bg-gray-100 dark:bg-gray-800 my-1" />

              <button
                type="button"
                onClick={() => {
                  setIsMoreMenuOpen(false);
                  if (window.confirm('Reset resume to the default template sample? Current unsaved changes will be replaced.')) {
                    resetToSample();
                  }
                }}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs text-left text-ink hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5 text-gray-400" />
                <span>Reset to Sample</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsMoreMenuOpen(false);
                  if (window.confirm('Clear all resume fields? This cannot be undone except via Undo history.')) {
                    clearAll();
                  }
                }}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs text-left text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5 text-red-400" />
                <span>Clear All Fields</span>
              </button>
            </div>
          )}
        </div>

        {/* Theme toggle with Icon Swap */}
        <Button
          variant="ghost"
          size="xs"
          onClick={toggleTheme}
          title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} theme`}
          className="h-8 w-8 p-0 text-gray-500 hover:text-ink flex items-center justify-center shrink-0"
        >
          <span className="t-icon-swap" data-state={theme === 'light' ? 'a' : 'b'}>
            <span className="t-icon" data-icon="a">
              <Moon className="w-3.5 h-3.5" />
            </span>
            <span className="t-icon" data-icon="b">
              <Sun className="w-3.5 h-3.5" />
            </span>
          </span>
        </Button>

        {/* Focus Mode toggle (Desktop) */}
        <Button
          variant={focusMode ? 'primary' : 'secondary'}
          size="sm"
          onClick={() => toggleFocusMode()}
          title="Toggle Fullscreen Focus Preview"
          icon={<Maximize2 className="w-3.5 h-3.5" />}
          className="hidden lg:inline-flex text-xs h-7.5"
        >
          {focusMode ? 'Exit Focus' : 'Focus'}
        </Button>

        {/* Primary Export CTA */}
        <Button
          variant="primary"
          size="sm"
          onClick={() => setExportModalOpen(true)}
          icon={<Download className="w-3.5 h-3.5" />}
          className="h-7.5 sm:h-8 px-2.5 sm:px-3 text-xs shadow-sm font-medium shrink-0 bg-orange-600 hover:bg-orange-500 text-white"
        >
          Export
        </Button>
      </div>
    </header>
  );
};
