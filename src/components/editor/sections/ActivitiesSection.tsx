import React from 'react';
import { useResumeStore } from '../../../features/resume/store/resumeStore';
import { RepeatableSection } from '../RepeatableSection';
import { BulletListEditor } from '../BulletListEditor';
import { Input } from '../../ui/Input';
import { ActivityEntry } from '../../../features/resume/types/resume';

export const ActivitiesSection: React.FC = () => {
  const activities = useResumeStore((state) => state.resumeData.activities);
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
        const dateRange = item.isCurrent
          ? `${item.startDate ? item.startDate + ' – ' : ''}Present`
          : item.startDate && item.endDate
          ? `${item.startDate} – ${item.endDate}`
          : item.startDate || item.endDate || '';

        return {
          title: item.organization || '(Untitled Organization)',
          subtitle: item.role ? `Role: ${item.role}` : undefined,
          meta: dateRange || item.location,
        };
      }}
      renderForm={(item) => (
        <div className="space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div className="sm:col-span-2">
              <Input
                label="Organization / Club"
                placeholder="e.g. GOOGLE DEVELOPER STUDENT CLUB (GDSC)"
                value={item.organization}
                onChange={(e) => updateActivity(item.id, { organization: e.target.value })}
              />
            </div>
            <Input
              label="Location"
              placeholder="e.g. Quezon City"
              value={item.location}
              onChange={(e) => updateActivity(item.id, { location: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <Input
              label="Role / Title"
              placeholder="e.g. Tech Lead"
              value={item.role}
              onChange={(e) => updateActivity(item.id, { role: e.target.value })}
            />
            <div className="grid grid-cols-2 gap-1.5">
              <Input
                label="Start Date"
                placeholder="e.g. Aug 2022"
                value={item.startDate}
                onChange={(e) => updateActivity(item.id, { startDate: e.target.value })}
              />
              <Input
                label="End Date"
                placeholder={item.isCurrent ? 'Present' : 'e.g. May 2024'}
                value={item.isCurrent ? 'Present' : item.endDate}
                onChange={(e) => updateActivity(item.id, { endDate: e.target.value })}
              />
            </div>
          </div>

          <BulletListEditor
            label="Activities & Contributions"
            bullets={item.highlights || []}
            onChange={(highlights) => updateActivity(item.id, { highlights })}
            placeholder="e.g. Organized 10+ hands-on coding workshops and a 3-day hackathon..."
          />
        </div>
      )}
    />
  );
};
