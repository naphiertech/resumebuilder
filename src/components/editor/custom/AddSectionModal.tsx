import React, { useState } from 'react';
import { Modal } from '../../ui/Modal';
import { Button } from '../../ui/Button';
import { FormField } from '../../ui/FormField';
import { 
  CUSTOM_SECTION_PRESETS, 
  CustomFieldDefinition, 
  CustomFieldType,
  CustomSectionPreset 
} from '../../../features/resume/types/customSection';
import { Plus, Trash2, Check, Sparkles, Sliders } from 'lucide-react';
import { generateId } from '../../../features/resume/utils/idGenerator';
import { validateTextField } from '../../../features/resume/utils/validation';

interface AddSectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddSection: (data: { title: string; fields: CustomFieldDefinition[]; defaultEntry?: Record<string, any> }) => void;
}

const FIELD_TYPE_OPTIONS: { value: CustomFieldType; label: string }[] = [
  { value: 'text', label: 'Short Text' },
  { value: 'textarea', label: 'Long Text / Paragraph' },
  { value: 'date', label: 'Date (Calendar Picker)' },
  { value: 'dateRange', label: 'Date Range (Text)' },
  { value: 'number', label: 'Number' },
  { value: 'email', label: 'Email Address' },
  { value: 'tel', label: 'Phone Number' },
  { value: 'url', label: 'URL / Web Link' },
  { value: 'checkbox', label: 'Checkbox (Yes / No)' },
  { value: 'location', label: 'Location' },
  { value: 'bullets', label: 'Bullet List' },
];

export const AddSectionModal: React.FC<AddSectionModalProps> = ({
  isOpen,
  onClose,
  onAddSection,
}) => {
  const [selectedPresetId, setSelectedPresetId] = useState<string>('awards');
  const [title, setTitle] = useState<string>('Awards & Honors');
  const [fields, setFields] = useState<CustomFieldDefinition[]>(
    CUSTOM_SECTION_PRESETS[0].fields
  );
  const [isCustomizing, setIsCustomizing] = useState<boolean>(false);

  const handleSelectPreset = (preset: CustomSectionPreset) => {
    setSelectedPresetId(preset.id);
    setTitle(preset.title);
    setFields(JSON.parse(JSON.stringify(preset.fields)));
    if (preset.id === 'custom') {
      setIsCustomizing(true);
    }
  };

  const handleAddField = () => {
    const newFieldId = generateId('field');
    setFields([
      ...fields,
      {
        id: newFieldId,
        label: 'New Field',
        type: 'text',
        placeholder: 'Enter value...',
      },
    ]);
  };

  const handleUpdateField = (id: string, updates: Partial<CustomFieldDefinition>) => {
    setFields(fields.map((f) => (f.id === id ? { ...f, ...updates } : f)));
  };

  const handleRemoveField = (id: string) => {
    if (fields.length <= 1) {
      alert('A section must have at least one field.');
      return;
    }
    setFields(fields.filter((f) => f.id !== id));
  };

  const titleError = validateTextField(title, { maxLength: 120, disallowPureNumbers: true });
  const hasFieldLabelErrors = fields.some((f) =>
    Boolean(validateTextField(f.label, { maxLength: 80, disallowPureNumbers: true }))
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || titleError || hasFieldLabelErrors) return;

    const currentPreset = CUSTOM_SECTION_PRESETS.find((p) => p.id === selectedPresetId);

    onAddSection({
      title: title.trim(),
      fields: fields.length > 0 ? fields : [{ id: 'title', label: 'Title', type: 'text' }],
      defaultEntry: currentPreset?.defaultEntry,
    });

    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add Resume Section" maxWidth="max-w-xl">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Preset Selection Grid */}
        <div>
          <label className="block text-[10px] font-mono uppercase tracking-wider text-gray-500 font-semibold mb-2">
            Suggested Presets
          </label>
          <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-3 gap-1.5 sm:gap-2">
            {CUSTOM_SECTION_PRESETS.map((preset) => {
              const isSelected = selectedPresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectPreset(preset)}
                  className={`flex flex-col text-left p-2 sm:p-2.5 rounded-lg border text-xs transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.98] relative ${
                    isSelected
                      ? 'border-ink bg-gray-50 dark:bg-gray-800 text-ink shadow-sm'
                      : 'border-gray-200 hover:border-gray-300 dark:hover:border-gray-700 bg-background text-gray-700 dark:text-gray-300'
                  }`}
                >
                  <div className="flex items-center justify-between w-full mb-0.5 sm:mb-1">
                    <span className="font-semibold text-ink truncate text-[11.5px] sm:text-xs">{preset.title}</span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-ink shrink-0" />}
                  </div>
                  <span className="text-[10px] text-gray-400 line-clamp-2 leading-tight">
                    {preset.description}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Section Title Input */}
        <div>
          <FormField
            type="text"
            label="Section Name"
            value={title}
            onChange={(val) => setTitle(val)}
            placeholder="e.g. Awards, Publications, Certifications"
            error={titleError || undefined}
            required
          />
        </div>

        {/* Fields Configuration & Preview */}
        <div className="pt-1 border-t border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <label className="text-[10px] font-mono uppercase tracking-wider text-gray-500 font-semibold">
              Fields ({fields.length})
            </label>
            <button
              type="button"
              onClick={() => setIsCustomizing(!isCustomizing)}
              className="text-[11px] font-mono text-gray-500 hover:text-ink flex items-center gap-1"
            >
              <Sliders className="w-3 h-3" />
              {isCustomizing ? 'Done Customizing' : 'Customize Fields'}
            </button>
          </div>

          {isCustomizing ? (
            /* Customizing Fields list */
            <div key="custom" className="t-step-panel space-y-2 max-h-48 overflow-y-auto pr-1">
              {fields.map((field) => (
                <div
                  key={field.id}
                  className="flex flex-col sm:flex-row items-stretch sm:items-center gap-1.5 sm:gap-2 p-2 bg-gray-50/70 dark:bg-gray-800/50 rounded-lg border border-gray-200/80"
                >
                  <input
                    type="text"
                    value={field.label}
                    onChange={(e) => handleUpdateField(field.id, { label: e.target.value })}
                    className="flex-1 text-xs bg-background border border-gray-200 rounded px-2 py-1.5 text-ink focus:outline-none focus:border-ink"
                    placeholder="Field Label"
                  />
                  <div className="flex items-center gap-1.5">
                    <select
                      value={field.type}
                      onChange={(e) =>
                        handleUpdateField(field.id, { type: e.target.value as CustomFieldType })
                      }
                      className="flex-1 sm:flex-none text-xs bg-background border border-gray-200 rounded px-2 py-1.5 text-ink focus:outline-none focus:border-ink"
                    >
                      {FIELD_TYPE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => handleRemoveField(field.id)}
                      className="text-gray-400 hover:text-red-500 p-1.5 rounded"
                      title="Remove field"
                      aria-label="Remove field"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={handleAddField}
                icon={<Plus className="w-3 h-3" />}
                className="w-full text-xs h-7"
              >
                Add Field
              </Button>
            </div>
          ) : (
            /* Field tags summary */
            <div key="summary" className="t-step-panel flex flex-wrap gap-1.5 p-2 sm:p-2.5 bg-gray-50/60 dark:bg-gray-900/40 rounded-lg border border-gray-200/60">
              {fields.map((f) => (
                <span
                  key={f.id}
                  className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 bg-background border border-gray-200 text-ink rounded font-mono"
                >
                  <span className="font-semibold">{f.label}</span>
                  <span className="text-gray-400 text-[9px]">({f.type})</span>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-2 pt-3 border-t border-gray-200">
          <Button type="button" variant="ghost" size="sm" onClick={onClose} className="h-8 text-xs">
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            disabled={!title.trim() || fields.length === 0 || Boolean(titleError) || hasFieldLabelErrors}
            icon={<Sparkles className="w-3.5 h-3.5" />}
            className="h-8 text-xs"
          >
            Add Section
          </Button>
        </div>
      </form>
    </Modal>
  );
};
