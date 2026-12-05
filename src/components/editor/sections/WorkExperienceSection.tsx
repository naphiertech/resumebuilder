import React from 'react';
import { useResumeStore } from '../../../features/resume/store/resumeStore';
import { RepeatableSection } from '../RepeatableSection';
import { BulletListEditor } from '../BulletListEditor';
import { FormField } from '../../ui/FormField';
import { WorkExperienceEntry } from '../../../features/resume/types/resume';
import { formatResumeDateRange, validateDateRange, toInputDateFormat } from '../../../features/resume/utils/dateUtils';
import { validateTextField } from '../../../features/resume/utils/validation';

const getWorkFieldErrors = (item: WorkExperienceEntry, allowedWords: string[]) => ({
  position: validateTextField(item.position, { maxLength: 200, disallowPureNumbers: true, allowedWords }),
  company: validateTextField(item.company, { maxLength: 200, disallowPureNumbers: true, allowedWords }),
  companyDescription: validateTextField(item.companyDescription, { maxLength: 400, allowedWords }),
  location: validateTextField(item.location, { maxLength: 150, disallowPureNumbers: true, allowedWords }),
  dateRange: validateDateRange(item.startDate, item.endDate, item.isCurrent),
});

export const WorkExperienceSection: React.FC = () => {
  const workExperience = useResumeStore((state) => state.resumeData.workExperience);
  const allowedWords = useResumeStore((state) => state.allowedWords);
  const addWorkExperience = useResumeStore((state) => state.addWorkExperience);
  const updateWorkExperience = useResumeStore((state) => state.updateWorkExperience);
  const deleteWorkExperience = useResumeStore((state) => state.deleteWorkExperience);
  const duplicateWorkExperience = useResumeStore((state) => state.duplicateWorkExperience);
  const reorderWorkExperience = useResumeStore((state) => state.reorderWorkExperience);

  return (
    <RepeatableSection<WorkExperienceEntry>
      items={workExperience}
      onAdd={() => addWorkExperience()}
      addButtonLabel="Add Work Experience"
      emptyMessage="No work experience added. Click below to add a job or role."
      onDuplicate={duplicateWorkExperience}
      onDelete={deleteWorkExperience}
      onReorder={reorderWorkExperience}
      getSummary={(item) => {
        const dateRange = formatResumeDateRange(item.startDate, item.endDate, item.isCurrent);
        const errs = getWorkFieldErrors(item, allowedWords);
        const bulletErrors = (item.highlights || []).filter((b) =>
          Boolean(validateTextField(b, { maxLength: 2000, allowedWords }))
        ).length;
        const errorCount = Object.values(errs).filter(Boolean).length + bulletErrors;

        return {
          title: item.position || '(Untitled Position)',
          subtitle: item.company ? `${item.company}${item.location ? ` · ${item.location}` : ''}` : undefined,
          meta: dateRange,
          errorCount,
        };
      }}
      renderForm={(item) => {
        const errs = getWorkFieldErrors(item, allowedWords);
        const dateValidationError = errs.dateRange;
        const formattedStartInput = toInputDateFormat(item.startDate);
        const formattedEndInput = toInputDateFormat(item.endDate);

        return (
          <div className="space-y-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <FormField
                type="text"
                label="Position / Title"
                placeholder="e.g. Junior Software Engineer"
                value={item.position}
                onChange={(val) => updateWorkExperience(item.id, { position: val })}
                error={errs.position || undefined}
              />
              <FormField
                type="text"
                label="Company Name"
                placeholder="e.g. TECHSTART SOLUTIONS"
                value={item.company}
                onChange={(val) => updateWorkExperience(item.id, { company: val })}
                error={errs.company || undefined}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <FormField
                type="textarea"
                rows={1}
                label="Company Description (Optional)"
                placeholder="e.g. early-stage fintech startup"
                value={item.companyDescription || ''}
                onChange={(val) => updateWorkExperience(item.id, { companyDescription: val })}
                error={errs.companyDescription || undefined}
              />
              <FormField
                type="text"
                label="Location"
                placeholder="e.g. BGC, Taguig"
                value={item.location}
                onChange={(val) => updateWorkExperience(item.id, { location: val })}
                error={errs.location || undefined}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <FormField
                type="date"
                label="Start Date"
                value={formattedStartInput}
                onChange={(val) => updateWorkExperience(item.id, { startDate: val })}
                error={dateValidationError ? dateValidationError : undefined}
              />
              <div className="space-y-1">
                <FormField
                  type="date"
                  label="End Date"
                  disabled={Boolean(item.isCurrent)}
                  value={item.isCurrent ? '' : formattedEndInput}
                  onChange={(val) => updateWorkExperience(item.id, { endDate: val })}
                  placeholder={item.isCurrent ? 'Present' : undefined}
                  helperText={item.isCurrent ? 'Currently working here (Output: Present)' : undefined}
                  error={dateValidationError && !item.isCurrent ? dateValidationError : undefined}
                />
                <div className="pt-0.5">
                  <FormField
                    type="checkbox"
                    label="I currently work here"
                    value={Boolean(item.isCurrent)}
                    onChange={(checked) => {
                      updateWorkExperience(item.id, {
                        isCurrent: checked,
                        endDate: checked ? '' : item.endDate,
                      });
                    }}
                  />
                </div>
              </div>
            </div>

            <BulletListEditor
              label="Responsibilities & Achievements"
              bullets={item.highlights || []}
              onChange={(highlights) => updateWorkExperience(item.id, { highlights })}
              placeholder="e.g. Built and shipped REST APIs in Laravel serving 50,000+ daily active users..."
            />
          </div>
        );
      }}
    />
  );
};
