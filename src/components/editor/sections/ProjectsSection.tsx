import React from 'react';
import { useResumeStore } from '../../../features/resume/store/resumeStore';
import { RepeatableSection } from '../RepeatableSection';
import { BulletListEditor } from '../BulletListEditor';
import { FormField } from '../../ui/FormField';
import { ProjectEntry } from '../../../features/resume/types/resume';
import { formatResumeDate } from '../../../features/resume/utils/dateUtils';
import { validateTextField, validateYearField } from '../../../features/resume/utils/validation';

const getProjectFieldErrors = (item: ProjectEntry, allowedWords: string[]) => ({
  name: validateTextField(item.name, { maxLength: 200, allowedWords }),
  type: validateTextField(item.type, { maxLength: 200, allowedWords }),
  year: validateYearField(item.year),
});

export const ProjectsSection: React.FC = () => {
  const projects = useResumeStore((state) => state.resumeData.projects);
  const allowedWords = useResumeStore((state) => state.allowedWords);
  const addProject = useResumeStore((state) => state.addProject);
  const updateProject = useResumeStore((state) => state.updateProject);
  const deleteProject = useResumeStore((state) => state.deleteProject);
  const duplicateProject = useResumeStore((state) => state.duplicateProject);
  const reorderProjects = useResumeStore((state) => state.reorderProjects);

  return (
    <RepeatableSection<ProjectEntry>
      items={projects}
      onAdd={() => addProject()}
      addButtonLabel="Add Project"
      emptyMessage="No projects added. Click below to add a project."
      onDuplicate={duplicateProject}
      onDelete={deleteProject}
      onReorder={reorderProjects}
      getSummary={(item) => {
        const errs = getProjectFieldErrors(item, allowedWords);
        const bulletErrors = (item.highlights || []).filter((b) =>
          Boolean(validateTextField(b, { maxLength: 2000, allowedWords }))
        ).length;
        const errorCount = Object.values(errs).filter(Boolean).length + bulletErrors;
        return {
          title: item.name || '(Untitled Project)',
          subtitle: item.type ? `Type: ${item.type}` : undefined,
          meta: formatResumeDate(item.year),
          errorCount,
        };
      }}
      renderForm={(item) => {
        const errs = getProjectFieldErrors(item, allowedWords);
        return (
          <div className="space-y-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <div className="sm:col-span-2">
                <FormField
                  type="text"
                  label="Project Name"
                  placeholder="e.g. JEEPNEY ROUTE FINDER"
                  value={item.name}
                  onChange={(val) => updateProject(item.id, { name: val })}
                  error={errs.name || undefined}
                />
              </div>
              <FormField
                type="text"
                label="Year / Date"
                placeholder="e.g. 2023"
                value={item.year}
                onChange={(val) => updateProject(item.id, { year: val })}
                error={errs.year || undefined}
              />
            </div>

            <FormField
              type="text"
              label="Project Type / Tech Stack (Optional)"
              placeholder="e.g. Mobile App or React Native, Node.js"
              value={item.type || ''}
              onChange={(val) => updateProject(item.id, { type: val })}
              error={errs.type || undefined}
            />

            <BulletListEditor
              label="Project Descriptions & Achievements"
              bullets={item.highlights || []}
              onChange={(highlights) => updateProject(item.id, { highlights })}
              placeholder="e.g. Built a React Native app that maps routes across Metro Manila; 1,000+ downloads..."
            />
          </div>
        );
      }}
    />
  );
};
