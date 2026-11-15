import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { Button } from './Button';
import { usePresence } from './usePresence';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  maxWidth?: string;
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = 'max-w-md',
}) => {
  const { isMounted, stateClassName } = usePresence(isOpen, 150);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isMounted) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      {/* Backdrop */}
      <div
        className={`t-backdrop ${stateClassName} fixed inset-0 bg-ink/30 dark:bg-black/60 backdrop-blur-sm`}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Card */}
      <div
        className={`t-modal ${stateClassName} relative w-full ${maxWidth} max-h-[92dvh] flex flex-col bg-background border border-gray-200 rounded-2xl shadow-bryl-modal overflow-hidden p-4 sm:p-6 z-10`}
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="flex items-start justify-between pb-3 sm:pb-4 border-b border-gray-200 mb-3 sm:mb-4 shrink-0">
          <div className="pr-2">
            <span className="micro-label block mb-0.5">Dialog</span>
            <h3 className="text-sm sm:text-base font-semibold text-ink tracking-tight">{title}</h3>
            {subtitle && <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>}
          </div>
          <Button
            variant="ghost"
            size="xs"
            onClick={onClose}
            aria-label="Close modal"
            className="text-gray-400 hover:text-ink -mr-1 -mt-1 p-1.5 shrink-0"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Content with internal scroll */}
        <div className="space-y-4 overflow-y-auto overflow-x-hidden pr-0.5 flex-1 min-h-0">
          {children}
        </div>
      </div>
    </div>
  );
};
