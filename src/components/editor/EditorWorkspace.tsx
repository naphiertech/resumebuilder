import React, { useMemo, useState } from 'react';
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
import { useResumeStore } from '../../features/resume/store/resumeStore';
import { SectionId, DEFAULT_SECTION_ORDER } from '../../features/resume/types/resume';
import { validateResumeData } from '../../features/resume/utils/validation';
import { SectionAccordion } from './SectionAccordion';
import { PersonalInfoSection } from './sections/PersonalInfoSection';
import { EducationSection } from './sections/EducationSection';
import { WorkExperienceSection } from './sections/WorkExperienceSection';
import { ProjectsSection } from './sections/ProjectsSection';
import { ActivitiesSection } from './sections/ActivitiesSection';
import { AdditionalSection } from './sections/AdditionalSection';
import { CharacterReferencesSection } from './sections/CharacterReferencesSection';
import { CustomSectionAccordion } from './custom/CustomSectionAccordion';
import { AddSectionModal } from './custom/AddSectionModal';
import { Button } from '../ui/Button';
import { Plus } from 'lucide-react';

interface SortableSectionProps {
  sectionId: SectionId;
  index: number;
  errorCount?: number;
  entryErrorCounts?: Record<string, number>;
}

const SortableSectionItem: React.FC<SortableSectionProps> = ({
  sectionId,
  index,
  errorCount = 0,
  entryErrorCounts,
}) => {
  const {
    resumeData,
    clearEducation,
    clearWorkExperience,
    clearProjects,
    clearActivities,
    addEducation,
    addWorkExperience,
    addProject,
    addActivity,
    addCharacterReference,
    clearCharacterReferences,
  } = useResumeStore();

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: `section-${sectionId}` });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : undefined,
  };

  const numberPrefix = String(index + 1).padStart(2, '0');

  // Check if it is a custom section
  if (sectionId.startsWith('custom:') || resumeData.customSections?.[sectionId]) {
    const customSection = resumeData.customSections?.[sectionId];
    if (!customSection) return null;
    return (
      <div ref={setNodeRef} style={style}>
        <CustomSectionAccordion
          section={customSection}
          numberPrefix={numberPrefix}
          errorCount={errorCount}
          entryErrorCounts={entryErrorCounts}
          dragHandleProps={{ attributes, listeners }}
          isDragging={isDragging}
        />
      </div>
    );
  }

  const renderBuiltInSection = () => {
    switch (sectionId) {
      case 'education':
        return (
          <SectionAccordion
            id="education"
            numberPrefix={numberPrefix}
            title="Education"
            itemCount={resumeData.education.length}
            errorCount={errorCount}
            isOpenDefault={true}
            onAddItem={() => addEducation()}
            onClearSection={clearEducation}
            dragHandleProps={{ attributes, listeners }}
            isDragging={isDragging}
          >
            <EducationSection />
          </SectionAccordion>
        );

      case 'workExperience':
        return (
          <SectionAccordion
            id="work-experience"
            numberPrefix={numberPrefix}
            title="Work Experience"
            itemCount={resumeData.workExperience.length}
            errorCount={errorCount}
            isOpenDefault={true}
            onAddItem={() => addWorkExperience()}
            onClearSection={clearWorkExperience}
            dragHandleProps={{ attributes, listeners }}
            isDragging={isDragging}
          >
            <WorkExperienceSection />
          </SectionAccordion>
        );

      case 'projects':
        return (
          <SectionAccordion
            id="projects"
            numberPrefix={numberPrefix}
            title="Projects"
            itemCount={resumeData.projects.length}
            errorCount={errorCount}
            isOpenDefault={true}
            onAddItem={() => addProject()}
            onClearSection={clearProjects}
            dragHandleProps={{ attributes, listeners }}
            isDragging={isDragging}
          >
            <ProjectsSection />
          </SectionAccordion>
        );

      case 'activities':
        return (
          <SectionAccordion
            id="activities"
            numberPrefix={numberPrefix}
            title="Activities"
            itemCount={resumeData.activities.length}
            errorCount={errorCount}
            isOpenDefault={false}
            onAddItem={() => addActivity()}
            onClearSection={clearActivities}
            dragHandleProps={{ attributes, listeners }}
            isDragging={isDragging}
          >
            <ActivitiesSection />
          </SectionAccordion>
        );

      case 'additional':
        return (
          <SectionAccordion
            id="additional"
            numberPrefix={numberPrefix}
            title="Additional"
            errorCount={errorCount}
            isOpenDefault={false}
            dragHandleProps={{ attributes, listeners }}
            isDragging={isDragging}
          >
            <AdditionalSection />
          </SectionAccordion>
        );

      case 'characterReferences':
        return (
          <SectionAccordion
            id="character-references"
            numberPrefix={numberPrefix}
            title="Character References"
            itemCount={(resumeData.characterReferences || []).length}
            errorCount={errorCount}
            isOpenDefault={true}
            onAddItem={() => addCharacterReference()}
            onClearSection={clearCharacterReferences}
            dragHandleProps={{ attributes, listeners }}
            isDragging={isDragging}
          >
            <CharacterReferencesSection />
          </SectionAccordion>
        );

      default:
        return null;
    }
  };

  return (
    <div ref={setNodeRef} style={style}>
      {renderBuiltInSection()}
    </div>
  );
};

export const EditorWorkspace: React.FC = () => {
  const [isAddSectionOpen, setIsAddSectionOpen] = useState(false);
  const resumeData = useResumeStore((state) => state.resumeData);
  const activeTemplateId = useResumeStore((state) => state.activeTemplateId);
  const allowedWords = useResumeStore((state) => state.allowedWords);
  const reorderSections = useResumeStore((state) => state.reorderSections);
  const addCustomSection = useResumeStore((state) => state.addCustomSection);
  const validationSummary = useMemo(
    () => validateResumeData(resumeData, activeTemplateId, allowedWords),
    [resumeData, activeTemplateId, allowedWords]
  );
  const rawSectionOrder = resumeData.sectionOrder || DEFAULT_SECTION_ORDER;

  // All non-personal sections in store order (used to compute store indices safely)
  const allBodySections = rawSectionOrder.filter(
    (id): id is Exclude<SectionId, 'personal'> => id !== 'personal'
  );

  // Filter body sections visible in the current format (Developer keeps Character References hidden)
  const bodySections = allBodySections.filter(
    (id) => activeTemplateId === 'professional-standard' || id !== 'characterReferences'
  );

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
      const activeSectionId = active.id.toString().replace('section-', '') as Exclude<SectionId, 'personal'>;
      const overSectionId = over.id.toString().replace('section-', '') as Exclude<SectionId, 'personal'>;

      const oldIndex = allBodySections.indexOf(activeSectionId);
      const newIndex = allBodySections.indexOf(overSectionId);

      if (oldIndex !== -1 && newIndex !== -1) {
        reorderSections(oldIndex, newIndex);
      }
    }
  };

  const sortableIds = bodySections.map((id) => `section-${id}`);

  return (
    <div className="p-3 sm:p-5 space-y-3 sm:space-y-3.5 max-w-2xl mx-auto pb-16 w-full box-border">
      {/* Editorial Title Banner */}
      <div className="flex items-center justify-between pb-1.5 border-b border-gray-200">
        <div>
          <span className="micro-label block mb-0.5">Workspace</span>
          <h2 className="text-xs sm:text-sm font-semibold tracking-tight text-ink uppercase">
            Resume Sections
          </h2>
        </div>
        <Button
          variant="outline"
          size="xs"
          onClick={() => setIsAddSectionOpen(true)}
          icon={<Plus className="w-3 h-3" />}
          className="text-xs h-7 px-2"
        >
          Add Section
        </Button>
      </div>

      {/* 01. Fixed Personal Information Header (Undraggable) */}
      <SectionAccordion
        id="personal-info"
        numberPrefix="01"
        title="Personal Information"
        errorCount={validationSummary.sectionCounts['personal'] || 0}
        isOpenDefault={true}
      >
        <PersonalInfoSection />
      </SectionAccordion>

      {/* Sortable Body Section Accordions (02 through N) */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext items={sortableIds} strategy={verticalListSortingStrategy}>
          <div className="space-y-3 sm:space-y-3.5">
            {bodySections.map((sectionId, index) => (
              <SortableSectionItem
                key={`sortable-${sectionId}`}
                sectionId={sectionId}
                index={index + 1} // Index 0 becomes 02, Index 1 becomes 03, etc.
                errorCount={validationSummary.sectionCounts[sectionId] || 0}
                entryErrorCounts={validationSummary.entryCounts}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>

      {/* Bottom "+ Add Section" Action Card */}
      <div className="pt-2">
        <button
          type="button"
          onClick={() => setIsAddSectionOpen(true)}
          className="t-card-hover w-full flex items-center justify-center gap-2 py-3 px-3 sm:px-4 border border-dashed border-gray-300 dark:border-gray-700 hover:border-ink dark:hover:border-gray-400 rounded-xl bg-gray-50/50 dark:bg-gray-800/30 hover:bg-gray-100/60 dark:hover:bg-gray-800/60 text-gray-600 dark:text-gray-300 hover:text-ink text-xs font-medium group"
        >
          <div className="p-1 rounded-md bg-background border border-gray-200 group-hover:border-ink transition-colors">
            <Plus className="w-3.5 h-3.5 text-gray-500 group-hover:text-ink" />
          </div>
          <span className="text-[11.5px] sm:text-xs">Add Custom Section (Awards, Certifications, Volunteer, etc.)</span>
        </button>
      </div>

      {/* Add Section Modal (Modal handles presence exit animation) */}
      <AddSectionModal
        isOpen={isAddSectionOpen}
        onClose={() => setIsAddSectionOpen(false)}
        onAddSection={(data) => addCustomSection(data)}
      />
    </div>
  );
};
