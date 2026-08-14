import React from 'react';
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

interface BulletListEditorProps {
  label?: string;
  bullets: string[];
  onChange: (bullets: string[]) => void;
  placeholder?: string;
  maxBullets?: number;
}

interface SortableBulletItemProps {
  id: string;
  index: number;
  text: string;
  placeholder?: string;
  onChange: (text: string) => void;
  onDelete: () => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
}

const SortableBulletItem: React.FC<SortableBulletItemProps> = ({
  id,
  text,
  placeholder,
  onChange,
  onDelete,
  onKeyDown,
}) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.3 : 1,
    zIndex: isDragging ? 10 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="group relative flex items-start gap-1.5 bg-background border border-gray-200/80 rounded-md p-1.5 hover:border-gray-300 transition-colors"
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
        onChange={(e) => onChange(e.target.value)}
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
  );
};

export const BulletListEditor: React.FC<BulletListEditorProps> = ({
  label = 'Bullet Points & Achievements',
  bullets,
  onChange,
  placeholder,
  maxBullets = 10,
}) => {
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
            {safeBullets.map((bullet, index) => (
              <SortableBulletItem
                key={`bullet-${index}`}
                id={`bullet-${index}`}
                index={index}
                text={bullet}
                placeholder={placeholder}
                onChange={(text) => handleUpdate(index, text)}
                onDelete={() => handleDelete(index)}
                onKeyDown={(e) => handleKeyDown(index, e)}
              />
            ))}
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
