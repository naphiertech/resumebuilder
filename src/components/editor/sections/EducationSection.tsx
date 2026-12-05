import React from 'react';
import { useResumeStore } from '../../../features/resume/store/resumeStore';
import { RepeatableSection } from '../RepeatableSection';
import { FormField } from '../../ui/FormField';
import { EducationEntry } from '../../../features/resume/types/resume';
import { formatResumeDate } from '../../../features/resume/utils/dateUtils';
import {
  validateGwaField,
  validateTextField,
  validateYearField,
} from '../../../features/resume/utils/validation';

const getEducationFieldErrors = (item: EducationEntry, allowedWords: string[]) => ({
  institution: validateTextField(item.institution, { maxLength: 200, disallowPureNumbers: true, allowedWords }),
  location: validateTextField(item.location, { maxLength: 150, disallowPureNumbers: true, allowedWords }),
  degree: validateTextField(item.degree, { maxLength: 200, disallowPureNumbers: true, allowedWords }),
  year: validateYearField(item.year),
  major: validateTextField(item.major, { maxLength: 150, disallowPureNumbers: true, allowedWords }),
  minor: validateTextField(item.minor, { maxLength: 150, disallowPureNumbers: true, allowedWords }),
  gwa: validateGwaField(item.gwa, allowedWords),
  coursework: validateTextField(item.coursework, { maxLength: 800, allowedWords }),
  description: validateTextField(item.description, { maxLength: 800, allowedWords }),
});

export const EducationSection: React.FC = () => {
  const education = useResumeStore((state) => state.resumeData.education);
  const allowedWords = useResumeStore((state) => state.allowedWords);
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
      getSummary={(item) => {
        const errs = getEducationFieldErrors(item, allowedWords);
        const errorCount = Object.values(errs).filter(Boolean).length;
        return {
          title: item.institution || '(Unnamed Institution)',
          subtitle: item.degree ? `${item.degree}${item.major ? ` (${item.major})` : ''}` : undefined,
          meta: formatResumeDate(item.year) || item.location,
          errorCount,
        };
      }}
      renderForm={(item) => {
        const errs = getEducationFieldErrors(item, allowedWords);
        return (
          <div className="space-y-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <div className="sm:col-span-2">
                <FormField
                  type="text"
                  label="Institution / University"
                  placeholder="e.g. UNIVERSITY OF THE PHILIPPINES – DILIMAN"
                  value={item.institution}
                  onChange={(val) => updateEducation(item.id, { institution: val })}
                  error={errs.institution || undefined}
                />
              </div>
              <FormField
                type="text"
                label="Location"
                placeholder="e.g. Quezon City"
                value={item.location}
                onChange={(val) => updateEducation(item.id, { location: val })}
                error={errs.location || undefined}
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
                  error={errs.degree || undefined}
                />
              </div>
              <FormField
                type="text"
                label="Graduation Year / Date"
                placeholder="e.g. 2024"
                value={item.year}
                onChange={(val) => updateEducation(item.id, { year: val })}
                error={errs.year || undefined}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <FormField
                type="text"
                label="Major"
                placeholder="e.g. Software Engineering"
                value={item.major || ''}
                onChange={(val) => updateEducation(item.id, { major: val })}
                error={errs.major || undefined}
              />
              <FormField
                type="text"
                label="Minor (Optional)"
                placeholder="e.g. Data Science"
                value={item.minor || ''}
                onChange={(val) => updateEducation(item.id, { minor: val })}
                error={errs.minor || undefined}
              />
            </div>

            <FormField
              type="text"
              label="GWA & Academic Distinctions"
              placeholder="e.g. 1.50 / 1.00 (Cum Laude); Dean’s Lister, 2021–2024"
              value={item.gwa || ''}
              onChange={(val) => updateEducation(item.id, { gwa: val })}
              error={errs.gwa || undefined}
            />

            <FormField
              type="textarea"
              rows={2}
              label="Relevant Coursework"
              placeholder="e.g. Data Structures & Algorithms, Software Engineering, Operating Systems..."
              value={item.coursework || ''}
              onChange={(val) => updateEducation(item.id, { coursework: val })}
              error={errs.coursework || undefined}
            />

            <FormField
              type="textarea"
              rows={1}
              label="Additional Description (Optional)"
              placeholder="e.g. Intensive program in the MERN stack (MongoDB, Express, React, Node.js)"
              value={item.description || ''}
              onChange={(val) => updateEducation(item.id, { description: val })}
              error={errs.description || undefined}
            />
          </div>
        );
      }}
    />
  );
};
