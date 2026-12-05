import React, { useState } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Copy, Trash2, ChevronUp, Edit3 } from 'lucide-react';
import { Button } from '../ui/Button';

interface SortableItemCardProps {
  id: string;
  index: number;
  title: string;
  subtitle?: string;
  meta?: string;
  errorCount?: number;
  isExpandedDefault?: boolean;
  onDuplicate: () => void;
  onDelete: () => void;
  renderForm: () => React.ReactNode;
}

const SortableItemCard: React.FC<SortableItemCardProps> = ({
  id,
  title,
  subtitle,
  meta,
  errorCount = 0,
  isExpandedDefault = false,
  onDuplicate,
  onDelete,
  renderForm,
}) => {
  const [isExpanded, setIsExpanded] = useState(isExpandedDefault);

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
    zIndex: isDragging ? 20 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      data-open={isExpanded ? 'true' : 'false'}
      data-dragging={isDragging ? 'true' : 'false'}
      className={`t-acc border rounded-lg transition-[border-color,background-color,box-shadow] duration-150 ${
        errorCount > 0
          ? 'bg-background border-red-400 dark:border-red-700/70'
          : isExpanded
          ? 'bg-background border-gray-300 dark:border-gray-400/50 shadow-bryl-card'
          : 'bg-gray-50/60 dark:bg-gray-800/30 border-gray-200 hover:border-gray-300'
      }`}
    >
      {/* Card Header / Summary */}
      <div className="flex items-center justify-between p-2.5 select-none gap-2">
        <div className="flex items-center gap-1.5 min-w-0 flex-1">
          {/* Drag Handle */}
          <button
            type="button"
            {...attributes}
            {...listeners}
            className="text-gray-400 hover:text-ink cursor-grab active:cursor-grabbing p-1.5 -ml-1 shrink-0 touch-none"
            title="Drag to reorder"
            aria-label="Drag to reorder"
          >
            <GripVertical className="w-3.5 h-3.5" />
          </button>

          {/* Summary Text */}
          <div
            className="flex-1 min-w-0 cursor-pointer"
            onClick={() => setIsExpanded(!isExpanded)}
          >
            <div className="flex items-baseline justify-between gap-1.5">
              <div className="flex items-center gap-1.5 min-w-0">
                <h4 className="text-xs font-semibold text-ink truncate">
                  {title || '(Untitled Entry)'}
                </h4>
                {errorCount > 0 && (
                  <span className="font-mono text-[9px] uppercase px-1 py-0.2 rounded bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300 font-semibold shrink-0">
                    {errorCount} {errorCount === 1 ? 'issue' : 'issues'}
                  </span>
                )}
              </div>
              {meta && (
                <span className="font-mono text-[10px] text-gray-400 shrink-0 ml-1">
                  {meta}
                </span>
              )}
            </div>
            {subtitle && (
              <p className="text-[11px] text-gray-500 truncate mt-0.5">{subtitle}</p>
            )}
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-0.5 shrink-0 ml-1">
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => setIsExpanded(!isExpanded)}
            title={isExpanded ? 'Collapse' : 'Edit'}
            aria-expanded={isExpanded}
            className="h-7 px-1.5 text-gray-500 hover:text-ink text-[11px]"
          >
            <span className="t-icon-swap" data-state={isExpanded ? 'b' : 'a'}>
              <span className="t-icon" data-icon="a">
                <Edit3 className="w-3.5 h-3.5" />
              </span>
              <span className="t-icon" data-icon="b">
                <ChevronUp className="w-3.5 h-3.5" />
              </span>
            </span>
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={onDuplicate}
            title="Duplicate entry"
            aria-label="Duplicate entry"
            className="h-7 w-7 p-0 text-gray-400 hover:text-ink flex items-center justify-center"
          >
            <Copy className="w-3.5 h-3.5" />
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={onDelete}
            title="Delete entry"
            aria-label="Delete entry"
            className="h-7 w-7 p-0 text-gray-400 hover:text-red-500 flex items-center justify-center"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>

      {/* Expanded Form Content (CSS Grid 0fr -> 1fr) */}
      <div className="t-acc-panel" data-panel-open={isExpanded ? 'true' : 'false'}>
        <div className="t-acc-panel-inner">
          <div className="p-3 sm:p-4 border-t border-gray-200 bg-background rounded-b-lg space-y-3">
            {renderForm()}
            <div className="flex justify-end pt-1">
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={() => setIsExpanded(false)}
                className="text-xs h-7 px-2.5"
              >
                Done Editing
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export interface RepeatableSectionProps<T extends { id: string }> {
  items: T[];
  onReorder: (startIndex: number, endIndex: number) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  getSummary: (item: T) => { title: string; subtitle?: string; meta?: string; errorCount?: number };
  renderForm: (item: T, index: number) => React.ReactNode;
  emptyMessage?: string;
  onAdd?: () => void;
  addButtonLabel?: string;
}

export function RepeatableSection<T extends { id: string }>({
  items,
  onReorder,
  onDuplicate,
  onDelete,
  getSummary,
  renderForm,
  emptyMessage = 'No entries added yet.',
  onAdd,
  addButtonLabel = 'Add Entry',
}: RepeatableSectionProps<T>) {
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 6,
      },
    }),
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 150,
        tolerance: 6,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = items.findIndex((item) => item.id === active.id);
      const newIndex = items.findIndex((item) => item.id === over.id);
      if (oldIndex !== -1 && newIndex !== -1) {
        onReorder(oldIndex, newIndex);
      }
    }
  };

  if (items.length === 0) {
    return (
      <div className="text-center py-4 px-3 border border-dashed border-gray-200 rounded-lg">
        <p className="text-xs text-gray-400 mb-2">{emptyMessage}</p>
        {onAdd && (
          <Button type="button" variant="outline" size="sm" onClick={onAdd} className="text-xs">
            {addButtonLabel}
          </Button>
        )}
      </div>
    );
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        items={items.map((item) => item.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="space-y-2">
          {items.map((item, index) => {
            const summary = getSummary(item);
            return (
              <SortableItemCard
                key={item.id}
                id={item.id}
                index={index}
                title={summary.title}
                subtitle={summary.subtitle}
                meta={summary.meta}
                errorCount={summary.errorCount}
                isExpandedDefault={false}
                onDuplicate={() => onDuplicate(item.id)}
                onDelete={() => onDelete(item.id)}
                renderForm={() => renderForm(item, index)}
              />
            );
          })}
        </div>
      </SortableContext>
    </DndContext>
  );
}
