import React from 'react';
import { useResumeStore } from '../../../features/resume/store/resumeStore';
import { RepeatableSection } from '../RepeatableSection';
import { BulletListEditor } from '../BulletListEditor';
import { Input } from '../../ui/Input';
import { ProjectEntry } from '../../../features/resume/types/resume';

export const ProjectsSection: React.FC = () => {
  const projects = useResumeStore((state) => state.resumeData.projects);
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
      getSummary={(item) => ({
        title: item.name || '(Untitled Project)',
        subtitle: item.type ? `Type: ${item.type}` : undefined,
        meta: item.year,
      })}
      renderForm={(item) => (
        <div className="space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div className="sm:col-span-2">
              <Input
                label="Project Name"
                placeholder="e.g. JEEPNEY ROUTE FINDER"
                value={item.name}
                onChange={(e) => updateProject(item.id, { name: e.target.value })}
              />
            </div>
            <Input
              label="Year"
              placeholder="e.g. 2023"
              value={item.year}
              onChange={(e) => updateProject(item.id, { year: e.target.value })}
            />
          </div>

          <Input
            label="Project Type / Tech Stack (Optional)"
            placeholder="e.g. Mobile App or React Native, Node.js"
            value={item.type || ''}
            onChange={(e) => updateProject(item.id, { type: e.target.value })}
          />

          <BulletListEditor
            label="Project Descriptions & Achievements"
            bullets={item.highlights || []}
            onChange={(highlights) => updateProject(item.id, { highlights })}
            placeholder="e.g. Built a React Native app that maps routes across Metro Manila; 1,000+ downloads..."
          />
        </div>
      )}
    />
  );
};
