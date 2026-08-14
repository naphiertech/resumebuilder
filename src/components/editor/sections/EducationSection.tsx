import React from 'react';
import { useResumeStore } from '../../../features/resume/store/resumeStore';
import { RepeatableSection } from '../RepeatableSection';
import { FormField } from '../../ui/FormField';
import { EducationEntry } from '../../../features/resume/types/resume';
import { formatResumeDate } from '../../../features/resume/utils/dateUtils';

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
        meta: formatResumeDate(item.year) || item.location,
      })}
      renderForm={(item) => (
        <div className="space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div className="sm:col-span-2">
              <FormField
                type="text"
                label="Institution / University"
                placeholder="e.g. UNIVERSITY OF THE PHILIPPINES – DILIMAN"
                value={item.institution}
                onChange={(val) => updateEducation(item.id, { institution: val })}
              />
            </div>
            <FormField
              type="text"
              label="Location"
              placeholder="e.g. Quezon City"
              value={item.location}
              onChange={(val) => updateEducation(item.id, { location: val })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div className="sm:col-span-2">
              <FormField
                type="text"
                label="Degree / Program"
                placeholder="e.g. BS Computer Science"
                value={item.degree}
                onChange={(val) => updateEducation(item.id, { degree: val })}
              />
            </div>
            <FormField
              type="text"
              label="Graduation Year / Date"
              placeholder="e.g. 2024"
              value={item.year}
              onChange={(val) => updateEducation(item.id, { year: val })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <FormField
              type="text"
              label="Major"
              placeholder="e.g. Software Engineering"
              value={item.major || ''}
              onChange={(val) => updateEducation(item.id, { major: val })}
            />
            <FormField
              type="text"
              label="Minor (Optional)"
              placeholder="e.g. Data Science"
              value={item.minor || ''}
              onChange={(val) => updateEducation(item.id, { minor: val })}
            />
          </div>

          <FormField
            type="text"
            label="GWA & Academic Distinctions"
            placeholder="e.g. 1.50 / 1.00 (Cum Laude); Dean’s Lister, 2021–2024"
            value={item.gwa || ''}
            onChange={(val) => updateEducation(item.id, { gwa: val })}
          />

          <FormField
            type="textarea"
            rows={2}
            label="Relevant Coursework"
            placeholder="e.g. Data Structures & Algorithms, Software Engineering, Operating Systems..."
            value={item.coursework || ''}
            onChange={(val) => updateEducation(item.id, { coursework: val })}
          />

          <FormField
            type="textarea"
            rows={1}
            label="Additional Description (Optional)"
            placeholder="e.g. Intensive program in the MERN stack (MongoDB, Express, React, Node.js)"
            value={item.description || ''}
            onChange={(val) => updateEducation(item.id, { description: val })}
          />
        </div>
      )}
    />
  );
};
