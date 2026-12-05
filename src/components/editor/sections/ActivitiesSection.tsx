import React from 'react';
import { useResumeStore } from '../../../features/resume/store/resumeStore';
import { RepeatableSection } from '../RepeatableSection';
import { BulletListEditor } from '../BulletListEditor';
import { FormField } from '../../ui/FormField';
import { ActivityEntry } from '../../../features/resume/types/resume';
import { formatResumeDateRange, validateDateRange, toInputDateFormat } from '../../../features/resume/utils/dateUtils';
import { validateTextField } from '../../../features/resume/utils/validation';

const getActivityFieldErrors = (item: ActivityEntry, allowedWords: string[]) => ({
  organization: validateTextField(item.organization, { maxLength: 200, disallowPureNumbers: true, allowedWords }),
  location: validateTextField(item.location, { maxLength: 150, disallowPureNumbers: true, allowedWords }),
  role: validateTextField(item.role, { maxLength: 200, disallowPureNumbers: true, allowedWords }),
  dateRange: validateDateRange(item.startDate, item.endDate, item.isCurrent),
});

export const ActivitiesSection: React.FC = () => {
  const activities = useResumeStore((state) => state.resumeData.activities);
  const allowedWords = useResumeStore((state) => state.allowedWords);
  const addActivity = useResumeStore((state) => state.addActivity);
  const updateActivity = useResumeStore((state) => state.updateActivity);
  const deleteActivity = useResumeStore((state) => state.deleteActivity);
  const duplicateActivity = useResumeStore((state) => state.duplicateActivity);
  const reorderActivities = useResumeStore((state) => state.reorderActivities);

  return (
    <RepeatableSection<ActivityEntry>
      items={activities}
      onAdd={() => addActivity()}
      addButtonLabel="Add Activity"
      emptyMessage="No activities added. Click below to add an extracurricular or leadership role."
      onDuplicate={duplicateActivity}
      onDelete={deleteActivity}
      onReorder={reorderActivities}
      getSummary={(item) => {
        const dateRange = formatResumeDateRange(item.startDate, item.endDate, item.isCurrent);
        const errs = getActivityFieldErrors(item, allowedWords);
        const bulletErrors = (item.highlights || []).filter((b) =>
          Boolean(validateTextField(b, { maxLength: 2000, allowedWords }))
        ).length;
        const errorCount = Object.values(errs).filter(Boolean).length + bulletErrors;

        return {
          title: item.organization || '(Untitled Organization)',
          subtitle: item.role ? `Role: ${item.role}` : undefined,
          meta: dateRange || item.location,
          errorCount,
        };
      }}
      renderForm={(item) => {
        const errs = getActivityFieldErrors(item, allowedWords);
        const dateValidationError = errs.dateRange;
        const formattedStartInput = toInputDateFormat(item.startDate);
        const formattedEndInput = toInputDateFormat(item.endDate);

        return (
          <div className="space-y-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <div className="sm:col-span-2">
                <FormField
                  type="text"
                  label="Organization / Club"
                  placeholder="e.g. GOOGLE DEVELOPER STUDENT CLUB (GDSC)"
                  value={item.organization}
                  onChange={(val) => updateActivity(item.id, { organization: val })}
                  error={errs.organization || undefined}
                />
              </div>
              <FormField
                type="text"
                label="Location"
                placeholder="e.g. Quezon City"
                value={item.location}
                onChange={(val) => updateActivity(item.id, { location: val })}
                error={errs.location || undefined}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <FormField
                type="text"
                label="Role / Title"
                placeholder="e.g. Tech Lead"
                value={item.role}
                onChange={(val) => updateActivity(item.id, { role: val })}
                error={errs.role || undefined}
              />
              <div className="space-y-1">
                <div className="grid grid-cols-2 gap-1.5">
                  <FormField
                    type="date"
                    label="Start Date"
                    value={formattedStartInput}
                    onChange={(val) => updateActivity(item.id, { startDate: val })}
                    error={dateValidationError ? dateValidationError : undefined}
                  />
                  <FormField
                    type="date"
                    label="End Date"
                    disabled={Boolean(item.isCurrent)}
                    value={item.isCurrent ? '' : formattedEndInput}
                    onChange={(val) => updateActivity(item.id, { endDate: val })}
                    placeholder={item.isCurrent ? 'Present' : undefined}
                    error={dateValidationError && !item.isCurrent ? dateValidationError : undefined}
                  />
                </div>
                <div className="pt-0.5">
                  <FormField
                    type="checkbox"
                    label="I am currently active here"
                    value={Boolean(item.isCurrent)}
                    onChange={(checked) => {
                      updateActivity(item.id, {
                        isCurrent: checked,
                        endDate: checked ? '' : item.endDate,
                      });
                    }}
                  />
                </div>
              </div>
            </div>

            <BulletListEditor
              label="Activities & Contributions"
              bullets={item.highlights || []}
              onChange={(highlights) => updateActivity(item.id, { highlights })}
              placeholder="e.g. Organized 10+ hands-on coding workshops and a 3-day hackathon..."
            />
          </div>
        );
      }}
    />
  );
};
