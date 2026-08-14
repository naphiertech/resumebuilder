import React from 'react';
import { useResumeStore } from '../../../features/resume/store/resumeStore';
import { RepeatableSection } from '../RepeatableSection';
import { BulletListEditor } from '../BulletListEditor';
import { Input } from '../../ui/Input';
import { WorkExperienceEntry } from '../../../features/resume/types/resume';

export const WorkExperienceSection: React.FC = () => {
  const workExperience = useResumeStore((state) => state.resumeData.workExperience);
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
        const dateRange = item.isCurrent
          ? `${item.startDate ? item.startDate + ' – ' : ''}Present`
          : item.startDate && item.endDate
          ? `${item.startDate} – ${item.endDate}`
          : item.startDate || item.endDate || '';

        return {
          title: item.position || '(Untitled Position)',
          subtitle: item.company ? `${item.company}${item.location ? ` · ${item.location}` : ''}` : undefined,
          meta: dateRange,
        };
      }}
      renderForm={(item) => (
        <div className="space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <Input
              label="Position / Title"
              placeholder="e.g. Junior Software Engineer"
              value={item.position}
              onChange={(e) => updateWorkExperience(item.id, { position: e.target.value })}
            />
            <Input
              label="Company Name"
              placeholder="e.g. TECHSTART SOLUTIONS"
              value={item.company}
              onChange={(e) => updateWorkExperience(item.id, { company: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <Input
              label="Company Description (Optional)"
              placeholder="e.g. early-stage fintech startup"
              value={item.companyDescription || ''}
              onChange={(e) => updateWorkExperience(item.id, { companyDescription: e.target.value })}
            />
            <Input
              label="Location"
              placeholder="e.g. BGC, Taguig"
              value={item.location}
              onChange={(e) => updateWorkExperience(item.id, { location: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <Input
              label="Start Date"
              placeholder="e.g. Jan 2024"
              value={item.startDate}
              onChange={(e) => updateWorkExperience(item.id, { startDate: e.target.value })}
            />
            <div className="space-y-1">
              <Input
                label="End Date"
                placeholder={item.isCurrent ? 'Present' : 'e.g. Dec 2024'}
                disabled={item.isCurrent}
                value={item.isCurrent ? 'Present' : item.endDate}
                onChange={(e) => updateWorkExperience(item.id, { endDate: e.target.value })}
              />
              <label className="flex items-center gap-1.5 cursor-pointer pt-0.5 select-none">
                <input
                  type="checkbox"
                  checked={item.isCurrent || false}
                  onChange={(e) => {
                    const isChecked = e.target.checked;
                    updateWorkExperience(item.id, {
                      isCurrent: isChecked,
                      endDate: isChecked ? 'Present' : '',
                    });
                  }}
                  className="rounded border-gray-300 text-ink focus:ring-ink"
                />
                <span className="text-[11px] text-gray-500">I currently work here</span>
              </label>
            </div>
          </div>

          <BulletListEditor
            label="Responsibilities & Achievements"
            bullets={item.highlights || []}
            onChange={(highlights) => updateWorkExperience(item.id, { highlights })}
            placeholder="e.g. Built and shipped REST APIs in Laravel serving 50,000+ daily active users..."
          />
        </div>
      )}
    />
  );
};
