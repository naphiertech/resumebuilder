import React from 'react';
import { useResumeStore } from '../../../features/resume/store/resumeStore';
import { RepeatableSection } from '../RepeatableSection';
import { Input } from '../../ui/Input';
import { Textarea } from '../../ui/Textarea';
import { EducationEntry } from '../../../features/resume/types/resume';

export const EducationSection: React.FC = () => {
  const education = useResumeStore((state) => state.resumeData.education);
  const addEducation = useResumeStore((state) => state.addEducation);
  const updateEducation = useResumeStore((state) => state.updateEducation);
  const deleteEducation = useResumeStore((state) => state.deleteEducation);
  const duplicateEducation = useResumeStore((state) => state.duplicateEducation);
  const reorderEducation = useResumeStore((state) => state.reorderEducation);

  return (
    <RepeatableSection<EducationEntry>
      items={education}
      onAdd={() => addEducation()}
      addButtonLabel="Add Education"
      emptyMessage="No education entries. Click below to add an institution or degree."
      onDuplicate={duplicateEducation}
      onDelete={deleteEducation}
      onReorder={reorderEducation}
      getSummary={(item) => ({
        title: item.institution || '(Unnamed Institution)',
        subtitle: item.degree ? `${item.degree}${item.major ? ` (${item.major})` : ''}` : undefined,
        meta: item.year || item.location,
      })}
      renderForm={(item) => (
        <div className="space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div className="sm:col-span-2">
              <Input
                label="Institution / University"
                placeholder="e.g. UNIVERSITY OF THE PHILIPPINES – DILIMAN"
                value={item.institution}
                onChange={(e) => updateEducation(item.id, { institution: e.target.value })}
              />
            </div>
            <Input
              label="Location"
              placeholder="e.g. Quezon City"
              value={item.location}
              onChange={(e) => updateEducation(item.id, { location: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div className="sm:col-span-2">
              <Input
                label="Degree / Program"
                placeholder="e.g. BS Computer Science"
                value={item.degree}
                onChange={(e) => updateEducation(item.id, { degree: e.target.value })}
              />
            </div>
            <Input
              label="Graduation Year"
              placeholder="e.g. 2024"
              value={item.year}
              onChange={(e) => updateEducation(item.id, { year: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <Input
              label="Major"
              placeholder="e.g. Software Engineering"
              value={item.major || ''}
              onChange={(e) => updateEducation(item.id, { major: e.target.value })}
            />
            <Input
              label="Minor (Optional)"
              placeholder="e.g. Data Science"
              value={item.minor || ''}
              onChange={(e) => updateEducation(item.id, { minor: e.target.value })}
            />
          </div>

          <Input
            label="GWA & Academic Distinctions"
            placeholder="e.g. 1.50 / 1.00 (Cum Laude); Dean’s Lister, 2021–2024"
            value={item.gwa || ''}
            onChange={(e) => updateEducation(item.id, { gwa: e.target.value })}
          />

          <Textarea
            label="Relevant Coursework"
            placeholder="e.g. Data Structures & Algorithms, Software Engineering, Operating Systems..."
            value={item.coursework || ''}
            onChange={(e) => updateEducation(item.id, { coursework: e.target.value })}
          />

          <Input
            label="Additional Description (Optional)"
            placeholder="e.g. Intensive program in the MERN stack (MongoDB, Express, React, Node.js)"
            value={item.description || ''}
            onChange={(e) => updateEducation(item.id, { description: e.target.value })}
          />
        </div>
      )}
    />
  );
};
