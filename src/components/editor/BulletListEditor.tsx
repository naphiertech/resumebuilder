import React, { useEffect, useState } from 'react';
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
import { GripVertical, Plus, Trash2 } from 'lucide-react';
import { Button } from '../ui/Button';
import {
  isBlockedGibberishPaste,
  TextValidationIssue,
  validateTextFieldDetailed,
} from '../../features/resume/utils/validation';
import { useResumeStore } from '../../features/resume/store/resumeStore';

interface BulletListEditorProps {
  label?: string;
  bullets: string[];
  onChange: (bullets: string[]) => void;
  placeholder?: string;
  maxBullets?: number;
  getBulletError?: (text: string, index: number) => string | null;
}

interface SortableBulletItemProps {
  id: string;
  index: number;
  text: string;
  placeholder?: string;
  issue?: TextValidationIssue | null;
  allowedWords: string[];
  onAllowWord: (word: string) => void;
  onChange: (text: string) => void;
  onDelete: () => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
}

const SortableBulletItem: React.FC<SortableBulletItemProps> = ({
  id,
  text,
  placeholder,
  issue,
  allowedWords,
  onAllowWord,
  onChange,
  onDelete,
  onKeyDown,
}) => {
  const [pasteNotice, setPasteNotice] = useState<string | null>(null);
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id,
  });

  useEffect(() => {
    if (!pasteNotice) return;
    const timer = window.setTimeout(() => setPasteNotice(null), 3200);
    return () => window.clearTimeout(timer);
  }, [pasteNotice]);

  const effectiveError = issue?.message || pasteNotice || null;
  const allowableWord = !pasteNotice ? issue?.allowableWord : undefined;

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.3 : 1,
    zIndex: isDragging ? 10 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} className="space-y-0.5">
      <div
        className={`group relative flex items-start gap-1.5 bg-background border rounded-md p-1.5 transition-colors ${
          effectiveError
            ? 'border-red-500'
            : 'border-gray-200/80 hover:border-gray-300'
        }`}
      >
        <button
          type="button"
          {...attributes}
          {...listeners}
          className="mt-1 text-gray-400 hover:text-ink cursor-grab active:cursor-grabbing p-1 touch-none shrink-0"
          title="Drag to reorder"
          aria-label="Drag to reorder"
        >
          <GripVertical className="w-3.5 h-3.5" />
        </button>

        <span className="mt-1 text-gray-400 font-bold text-xs select-none shrink-0">•</span>

        <textarea
          rows={1}
          value={text}
          onChange={(e) => {
            setPasteNotice(null);
            onChange(e.target.value);
          }}
          onPaste={(e) => {
            const pasted = e.clipboardData?.getData('text') ?? '';
            const gib = isBlockedGibberishPaste(pasted, allowedWords);
            if (gib) {
              e.preventDefault();
              setPasteNotice(`Blocked pasted gibberish: ${gib}`);
            }
          }}
          onKeyDown={onKeyDown}
          placeholder={placeholder || 'Describe accomplishment or responsibility...'}
          aria-label="Bullet point description"
          className="flex-1 text-xs bg-transparent text-ink placeholder:text-gray-400 focus:outline-none resize-y min-h-[26px] py-0.5 leading-relaxed"
        />

        <Button
          type="button"
          variant="ghost"
          size="xs"
          onClick={onDelete}
          title="Delete bullet"
          aria-label="Delete bullet"
          className="opacity-70 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity text-gray-400 hover:text-red-500 h-7 w-7 p-0 flex items-center justify-center shrink-0"
        >
          <Trash2 className="w-3 h-3" />
        </Button>
      </div>
      {effectiveError && (
        <div className="flex items-center justify-between gap-2 flex-wrap pl-1">
          <p className="text-[10px] text-red-500 font-medium">{effectiveError}</p>
          {allowableWord && (
            <button
              type="button"
              onClick={() => onAllowWord(allowableWord)}
              className="font-mono text-[9.5px] px-1.5 py-0.5 rounded border border-gray-300 dark:border-gray-700 bg-background hover:border-ink text-ink transition-colors shrink-0"
            >
              Allow "{allowableWord}"
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export const BulletListEditor: React.FC<BulletListEditorProps> = ({
  label = 'Bullet Points & Achievements',
  bullets,
  onChange,
  placeholder,
  maxBullets = 10,
  getBulletError,
}) => {
  const allowedWords = useResumeStore((state) => state.allowedWords);
  const allowValidationWord = useResumeStore((state) => state.allowValidationWord);
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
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

  const safeBullets = bullets && bullets.length > 0 ? bullets : [''];

  const handleUpdate = (index: number, text: string) => {
    const next = [...safeBullets];
    next[index] = text;
    onChange(next);
  };

  const handleAdd = () => {
    if (safeBullets.length >= maxBullets) return;
    onChange([...safeBullets, '']);
  };

  const handleDelete = (index: number) => {
    if (safeBullets.length === 1) {
      onChange(['']);
      return;
    }
    const next = safeBullets.filter((_, i) => i !== index);
    onChange(next);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = parseInt(active.id.toString().replace('bullet-', ''), 10);
      const newIndex = parseInt(over.id.toString().replace('bullet-', ''), 10);
      if (!isNaN(oldIndex) && !isNaN(newIndex) && oldIndex !== newIndex) {
        const next = [...safeBullets];
        const [removed] = next.splice(oldIndex, 1);
        next.splice(newIndex, 0, removed);
        onChange(next);
      }
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      const next = [...safeBullets];
      next.splice(index + 1, 0, '');
      onChange(next);
    } else if (e.key === 'Backspace' && safeBullets[index] === '' && safeBullets.length > 1) {
      e.preventDefault();
      handleDelete(index);
    }
  };

  const itemIds = safeBullets.map((_, i) => `bullet-${i}`);

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label className="block text-[10px] font-mono uppercase tracking-wider text-gray-500 font-medium">
          {label}
        </label>
        <span className="font-mono text-[9px] text-gray-400">
          {safeBullets.filter((b) => b.trim().length > 0).length} items
        </span>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext items={itemIds} strategy={verticalListSortingStrategy}>
          <div className="space-y-1.5">
            {safeBullets.map((bullet, index) => {
              const issue: TextValidationIssue | null = getBulletError
                ? (() => {
                    const customErr = getBulletError(bullet, index);
                    return customErr ? { message: customErr } : null;
                  })()
                : validateTextFieldDetailed(bullet, { maxLength: 2000, allowedWords });
              return (
                <SortableBulletItem
                  key={`bullet-${index}`}
                  id={`bullet-${index}`}
                  index={index}
                  text={bullet}
                  placeholder={placeholder}
                  issue={issue}
                  allowedWords={allowedWords}
                  onAllowWord={allowValidationWord}
                  onChange={(text) => handleUpdate(index, text)}
                  onDelete={() => handleDelete(index)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                />
              );
            })}
          </div>
        </SortableContext>
      </DndContext>

      {safeBullets.length < maxBullets && (
        <Button
          type="button"
          variant="outline"
          size="xs"
          onClick={handleAdd}
          icon={<Plus className="w-3 h-3" />}
          className="w-full text-xs text-gray-500 hover:text-ink mt-1 h-7"
        >
          Add Bullet Point
        </Button>
      )}
    </div>
  );
};
