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
import { CustomSection, CustomSectionEntry } from '../../../features/resume/types/customSection';
import { useResumeStore } from '../../../features/resume/store/resumeStore';
import { SectionAccordion } from '../SectionAccordion';
import { CustomSectionEditor } from './CustomSectionEditor';
import { EditSectionSchemaModal } from './EditSectionSchemaModal';
import { Modal } from '../../ui/Modal';
import { Button } from '../../ui/Button';
import { AccordionChevron } from '../../ui/MotionPrimitives';
import { GripVertical, Copy, Trash2, Settings } from 'lucide-react';

interface CustomSectionAccordionProps {
  section: CustomSection;
  numberPrefix: string;
  errorCount?: number;
  entryErrorCounts?: Record<string, number>;
  dragHandleProps?: {
    attributes?: any;
    listeners?: any;
  };
  isDragging?: boolean;
}

interface SortableCustomEntryProps {
  entry: CustomSectionEntry;
  section: CustomSection;
  index: number;
  errorCount?: number;
}

const SortableCustomEntry: React.FC<SortableCustomEntryProps> = ({
  entry,
  section,
  errorCount = 0,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const {
    updateCustomSectionEntry,
    deleteCustomSectionEntry,
    duplicateCustomSectionEntry,
  } = useResumeStore();

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: entry.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : undefined,
  };

  // Find primary and secondary title for summary card
  const primaryField = section.fields[0];
  const dateField = section.fields.find((f) => f.type === 'date' || f.type === 'dateRange');
  const secondaryField = section.fields[1] && section.fields[1].id !== dateField?.id ? section.fields[1] : undefined;

  const primaryValue = (entry.values[primaryField?.id] as string) || '';
  const dateValue = dateField ? (entry.values[dateField.id] as string) || '' : '';
  const secondaryValue = secondaryField ? (entry.values[secondaryField.id] as string) || '' : '';

  const titleSummary = primaryValue.trim() || 'Untitled Entry';

  return (
    <div
      ref={setNodeRef}
      style={style}
      data-open={isOpen ? 'true' : 'false'}
      data-dragging={isDragging ? 'true' : 'false'}
      className={`t-acc border rounded-lg bg-background transition-[border-color,box-shadow,opacity] duration-150 ${
        isDragging
          ? 'border-ink shadow-md opacity-90'
          : errorCount > 0
          ? 'border-red-400 dark:border-red-700/70'
          : 'border-gray-200 hover:border-gray-300 dark:hover:border-gray-700'
      }`}
    >
      {/* Header bar / collapsed card */}
      <div className="flex items-center justify-between p-2.5 bg-gray-50/50 dark:bg-gray-800/30 select-none gap-2">
        <div className="flex items-center gap-1.5 min-w-0 flex-1">
          <button
            type="button"
            {...attributes}
            {...listeners}
            className="cursor-grab active:cursor-grabbing text-gray-400 hover:text-ink p-1.5 -ml-1 rounded hover:bg-gray-200/50 transition-colors shrink-0 touch-none"
            title="Drag to reorder"
            aria-label="Drag to reorder"
          >
            <GripVertical className="w-3.5 h-3.5" />
          </button>

          <div
            className="flex-1 min-w-0 cursor-pointer"
            onClick={() => setIsOpen(!isOpen)}
          >
            <div className="flex items-baseline justify-between gap-1.5">
              <div className="flex items-center gap-1.5 min-w-0">
                <h4 className="text-xs font-semibold text-ink truncate">
                  {titleSummary}
                </h4>
                {errorCount > 0 && (
                  <span className="font-mono text-[9px] uppercase px-1 py-0.2 rounded bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300 font-semibold shrink-0">
                    {errorCount} {errorCount === 1 ? 'issue' : 'issues'}
                  </span>
                )}
              </div>
              {dateValue && (
                <span className="font-mono text-[10px] text-gray-400 shrink-0 ml-1">
                  {dateValue}
                </span>
              )}
            </div>
            {secondaryValue && (
              <p className="text-[11px] text-gray-500 truncate mt-0.5">
                {secondaryValue}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-0.5 shrink-0 ml-1">
          <Button
            variant="ghost"
            size="xs"
            onClick={() => setIsOpen(!isOpen)}
            className="text-gray-500 hover:text-ink h-7 px-1.5"
            aria-expanded={isOpen}
            aria-label={isOpen ? 'Collapse' : 'Expand'}
          >
            <AccordionChevron isOpen={isOpen} className="w-3 h-3" />
          </Button>

          <Button
            variant="ghost"
            size="xs"
            onClick={() => duplicateCustomSectionEntry(section.id, entry.id)}
            icon={<Copy className="w-3 h-3" />}
            title="Duplicate entry"
            aria-label="Duplicate entry"
            className="text-gray-400 hover:text-ink h-7 w-7 p-0 flex items-center justify-center"
          />

          <Button
            variant="ghost"
            size="xs"
            onClick={() => deleteCustomSectionEntry(section.id, entry.id)}
            icon={<Trash2 className="w-3 h-3" />}
            title="Delete entry"
            aria-label="Delete entry"
            className="text-gray-400 hover:text-red-500 h-7 w-7 p-0 flex items-center justify-center"
          />
        </div>
      </div>

      {/* Expanded Edit Form (CSS Grid 0fr -> 1fr) */}
      <div className="t-acc-panel" data-panel-open={isOpen ? 'true' : 'false'}>
        <div className="t-acc-panel-inner">
          <div className="p-3 sm:p-4 border-t border-gray-200/60 bg-background rounded-b-lg">
            <CustomSectionEditor
              fields={section.fields}
              values={entry.values}
              onChange={(newValues) =>
                updateCustomSectionEntry(section.id, entry.id, newValues)
              }
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export const CustomSectionAccordion: React.FC<CustomSectionAccordionProps> = ({
  section,
  numberPrefix,
  errorCount = 0,
  entryErrorCounts,
  dragHandleProps,
  isDragging,
}) => {
  const [isEditSchemaOpen, setIsEditSchemaOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const {
    addCustomSectionEntry,
    reorderCustomSectionEntries,
    updateCustomSection,
    deleteCustomSection,
  } = useResumeStore();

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
      const oldIndex = section.entries.findIndex((item) => item.id === active.id);
      const newIndex = section.entries.findIndex((item) => item.id === over.id);
      if (oldIndex !== -1 && newIndex !== -1) {
        reorderCustomSectionEntries(section.id, oldIndex, newIndex);
      }
    }
  };

  const sortableIds = section.entries.map((item) => item.id);

  return (
    <>
      <SectionAccordion
        id={section.id}
        numberPrefix={numberPrefix}
        title={section.title}
        itemCount={section.entries.length}
        errorCount={errorCount}
        isOpenDefault={true}
        onAddItem={() => addCustomSectionEntry(section.id)}
        dragHandleProps={dragHandleProps}
        isDragging={isDragging}
      >
        <div className="space-y-3">
          {/* Section Toolbar: Edit Fields & Delete Section */}
          <div className="flex flex-wrap items-center justify-between gap-1.5 pb-2 border-b border-gray-200/60">
            <span className="text-[10px] font-mono uppercase text-gray-400 truncate max-w-[200px] sm:max-w-none">
              {section.fields.map((f) => f.label).join(' · ')}
            </span>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="xs"
                onClick={() => setIsEditSchemaOpen(true)}
                icon={<Settings className="w-3 h-3" />}
                className="text-gray-500 hover:text-ink text-[11px] h-6 px-1.5"
                title="Edit Section Name & Fields"
              >
                Configure Fields
              </Button>
              <Button
                variant="ghost"
                size="xs"
                onClick={() => setIsDeleteModalOpen(true)}
                icon={<Trash2 className="w-3 h-3" />}
                className="text-gray-400 hover:text-red-500 text-[11px] h-6 px-1.5"
                title="Delete Section"
              >
                Delete Section
              </Button>
            </div>
          </div>

          {/* Sortable entries */}
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext items={sortableIds} strategy={verticalListSortingStrategy}>
              <div className="space-y-2">
                {section.entries.map((entry, index) => (
                  <SortableCustomEntry
                    key={entry.id}
                    entry={entry}
                    section={section}
                    index={index}
                    errorCount={entryErrorCounts?.[entry.id] || 0}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>

          {section.entries.length === 0 && (
            <div className="text-center py-5 border border-dashed border-gray-200 rounded-lg bg-gray-50/40 dark:bg-gray-800/20">
              <p className="text-xs text-gray-400 mb-2">No entries yet in this section.</p>
              <Button
                variant="outline"
                size="xs"
                onClick={() => addCustomSectionEntry(section.id)}
                className="text-xs"
              >
                + Add Entry
              </Button>
            </div>
          )}
        </div>
      </SectionAccordion>

      {/* Edit Schema Modal (Modal handles presence exit animation) */}
      <EditSectionSchemaModal
        isOpen={isEditSchemaOpen}
        onClose={() => setIsEditSchemaOpen(false)}
        section={section}
        onSave={(updates) => updateCustomSection(section.id, updates)}
      />

      {/* Delete Section Confirmation Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title={`Delete "${section.title}"?`}
        maxWidth="max-w-sm"
      >
        <div className="space-y-4">
          <p className="text-xs text-gray-600 dark:text-gray-300">
            This will remove the <strong>{section.title}</strong> section and all of its {section.entries.length} {section.entries.length === 1 ? 'entry' : 'entries'}. This action cannot be undone.
          </p>
          <div className="flex items-center justify-end gap-2 pt-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsDeleteModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                deleteCustomSection(section.id);
                setIsDeleteModalOpen(false);
              }}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              Delete Section
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
};
