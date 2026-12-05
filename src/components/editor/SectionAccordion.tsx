import React, { useState } from 'react';
import { Plus, Trash2, GripVertical } from 'lucide-react';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { AccordionChevron } from '../ui/MotionPrimitives';

interface SectionAccordionProps {
  id: string;
  numberPrefix: string; // e.g. "01"
  title: string;
  itemCount?: number;
  errorCount?: number;
  isOpenDefault?: boolean;
  onAddItem?: () => void;
  onClearSection?: () => void;
  dragHandleProps?: {
    attributes?: any;
    listeners?: any;
  };
  isDragging?: boolean;
  children: React.ReactNode;
}

export const SectionAccordion: React.FC<SectionAccordionProps> = ({
  id,
  numberPrefix,
  title,
  itemCount,
  errorCount = 0,
  isOpenDefault = true,
  onAddItem,
  onClearSection,
  dragHandleProps,
  isDragging,
  children,
}) => {
  const [isOpen, setIsOpen] = useState(isOpenDefault);

  return (
    <div
      id={`section-${id}`}
      data-open={isOpen ? 'true' : 'false'}
      data-dragging={isDragging ? 'true' : 'false'}
      className={`t-acc border rounded-xl overflow-hidden transition-[border-color,box-shadow,opacity] duration-150 ${
        isDragging
          ? 'border-ink/40 shadow-lg ring-1 ring-ink/20 opacity-95 bg-background z-20'
          : errorCount > 0
          ? 'border-red-300 dark:border-red-800/70 bg-background'
          : 'border-gray-200 bg-background hover:border-gray-300 dark:hover:border-gray-700'
      }`}
    >
      {/* Accordion Header */}
      <div
        className={`flex items-center justify-between px-3 py-2.5 bg-gray-50/70 dark:bg-gray-100/30 select-none transition-colors duration-150 ${
          isOpen ? 'border-b border-gray-200/60' : 'border-b border-transparent'
        }`}
      >
        <div className="flex items-center gap-2 flex-1 min-w-0">
          {/* Drag Handle */}
          {dragHandleProps && (
            <button
              type="button"
              {...dragHandleProps.attributes}
              {...dragHandleProps.listeners}
              className="cursor-grab active:cursor-grabbing text-gray-400 hover:text-ink p-1 rounded hover:bg-gray-200/60 dark:hover:bg-gray-800 transition-colors shrink-0"
              title="Drag section to reorder"
              aria-label={`Drag section ${title} to reorder`}
            >
              <GripVertical className="w-3.5 h-3.5" />
            </button>
          )}

          {/* Title and Badge Clickable to toggle */}
          <div
            className="flex items-center gap-2 cursor-pointer flex-1 min-w-0 py-0.5"
            onClick={() => setIsOpen(!isOpen)}
          >
            <span className="font-mono text-[10px] text-gray-400 font-semibold tracking-wider shrink-0">
              {numberPrefix}
            </span>
            <span className="text-gray-300 dark:text-gray-600">—</span>
            <h3 className="font-mono text-xs uppercase font-semibold tracking-wider text-ink truncate">
              {title}
            </h3>
            {itemCount !== undefined && (
              <Badge size="xs" variant={itemCount > 0 ? 'default' : 'subtle'} className="ml-1">
                {itemCount}
              </Badge>
            )}
            {errorCount > 0 && (
              <span className="font-mono text-[9.5px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300 font-semibold shrink-0">
                {errorCount} {errorCount === 1 ? 'issue' : 'issues'}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0 ml-2">
          {onAddItem && (
            <Button
              variant="ghost"
              size="xs"
              onClick={(e) => {
                e.stopPropagation();
                if (!isOpen) setIsOpen(true);
                onAddItem();
              }}
              icon={<Plus className="w-3 h-3" />}
              title="Add entry"
              className="text-gray-500 hover:text-ink h-6 px-1.5"
            >
              Add
            </Button>
          )}

          {onClearSection && itemCount !== undefined && itemCount > 0 && (
            <Button
              variant="ghost"
              size="xs"
              onClick={(e) => {
                e.stopPropagation();
                if (window.confirm(`Are you sure you want to clear all ${title} items?`)) {
                  onClearSection();
                }
              }}
              icon={<Trash2 className="w-3 h-3" />}
              title="Clear all in section"
              className="text-gray-400 hover:text-red-500 h-6 px-1.5"
            />
          )}

          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            className="text-gray-400 hover:text-ink p-1 transition-colors duration-150"
            aria-expanded={isOpen}
            aria-label={isOpen ? 'Collapse section' : 'Expand section'}
          >
            <AccordionChevron isOpen={isOpen} className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Accordion Body (CSS Grid 0fr -> 1fr) */}
      <div className="t-acc-panel" data-panel-open={isOpen ? 'true' : 'false'}>
        <div className="t-acc-panel-inner">
          <div className="p-3.5 space-y-3.5">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};
