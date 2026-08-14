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
  ChevronLeft
} from 'lucide-react';
import { useResumeStore } from '../../features/resume/store/resumeStore';
import { Button } from '../ui/Button';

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
    theme,
    toggleTheme,
    focusMode,
    toggleFocusMode,
    setExportModalOpen,
  } = useResumeStore();

  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const moreMenuRef = useRef<HTMLDivElement>(null);

  // Close more menu on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target as Node)) {
        setIsMoreMenuOpen(false);
      }
    };
    if (isMoreMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isMoreMenuOpen]);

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
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [canUndo, canRedo, undo, redo, focusMode, toggleFocusMode, isMoreMenuOpen]);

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
          <span className="font-mono text-xs uppercase font-bold tracking-wider text-ink truncate hidden xs:inline">
            Resume Editor
          </span>
        </div>

        <span className="text-gray-300 dark:text-gray-700 hidden sm:inline">|</span>

        {/* Auto-save status badge */}
        <div className="flex items-center gap-1 shrink-0">
          <CheckCircle2 className="w-3 h-3 text-gray-400" />
          <span className="micro-label hidden md:inline">
            {isSaved ? 'Auto-saved' : 'Saving...'}
          </span>
        </div>
      </div>

      {/* Center / Action Toolbar */}
      <div className="flex items-center gap-0.5 sm:gap-1">
        {/* Undo */}
        <Button
          variant="ghost"
          size="xs"
          disabled={!canUndo}
          onClick={undo}
          title="Undo (Ctrl+Z)"
          aria-label="Undo"
          className="h-8 w-8 p-0 text-gray-500 hover:text-ink disabled:opacity-30 flex items-center justify-center shrink-0"
        >
          <Undo2 className="w-3.5 h-3.5" />
        </Button>

        {/* Redo */}
        <Button
          variant="ghost"
          size="xs"
          disabled={!canRedo}
          onClick={redo}
          title="Redo (Ctrl+Y)"
          aria-label="Redo"
          className="h-8 w-8 p-0 text-gray-500 hover:text-ink disabled:opacity-30 flex items-center justify-center shrink-0"
        >
          <Redo2 className="w-3.5 h-3.5" />
        </Button>

        <div className="h-4 w-[1px] bg-gray-200 mx-0.5 sm:mx-1 hidden sm:block" />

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
        {/* Compact Mobile More Actions Menu (Reset, Clear, Focus) */}
        <div className="relative lg:hidden" ref={moreMenuRef}>
          <Button
            variant="ghost"
            size="xs"
            onClick={() => setIsMoreMenuOpen(!isMoreMenuOpen)}
            title="More actions"
            aria-label="More options"
            className="h-8 w-8 p-0 text-gray-500 hover:text-ink"
          >
            <MoreVertical className="w-4 h-4" />
          </Button>

          {isMoreMenuOpen && (
            <div className="absolute right-0 top-full mt-1.5 w-44 bg-background border border-gray-200 rounded-xl shadow-bryl-card py-1 z-50 animate-in fade-in zoom-in-95 duration-100">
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

        {/* Theme toggle */}
        <Button
          variant="ghost"
          size="xs"
          onClick={toggleTheme}
          title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} theme`}
          className="h-8 w-8 p-0 text-gray-500 hover:text-ink flex items-center justify-center shrink-0"
        >
          {theme === 'light' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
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
