import React, { useState } from 'react';
import { Modal } from '../../ui/Modal';
import { Button } from '../../ui/Button';
import { FormField } from '../../ui/FormField';
import { 
  CustomFieldDefinition, 
  CustomFieldType,
  CustomSection 
} from '../../../features/resume/types/customSection';
import { Plus, Trash2, Save } from 'lucide-react';
import { generateId } from '../../../features/resume/utils/idGenerator';
import { validateTextField } from '../../../features/resume/utils/validation';

interface EditSectionSchemaModalProps {
  isOpen: boolean;
  onClose: () => void;
  section: CustomSection;
  onSave: (updates: { title: string; fields: CustomFieldDefinition[] }) => void;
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

export const EditSectionSchemaModal: React.FC<EditSectionSchemaModalProps> = ({
  isOpen,
  onClose,
  section,
  onSave,
}) => {
  const [title, setTitle] = useState<string>(section.title);
  const [fields, setFields] = useState<CustomFieldDefinition[]>(
    JSON.parse(JSON.stringify(section.fields))
  );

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

    onSave({
      title: title.trim(),
      fields: fields.length > 0 ? fields : [{ id: 'title', label: 'Title', type: 'text' }],
    });

    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Edit Section: ${section.title}`} maxWidth="max-w-md">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Section Title Input */}
        <div>
          <FormField
            type="text"
            label="Section Name"
            value={title}
            onChange={(val) => setTitle(val)}
            placeholder="Section Name"
            error={titleError || undefined}
            required
          />
        </div>

        {/* Fields list */}
        <div className="space-y-2">
          <label className="block text-[10px] font-mono uppercase tracking-wider text-gray-500 font-semibold">
            Field Definitions ({fields.length})
          </label>
          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {fields.map((field) => (
              <div
                key={field.id}
                className="flex items-center gap-2 p-2 bg-gray-50/70 dark:bg-gray-800/50 rounded-lg border border-gray-200/80"
              >
                <input
                  type="text"
                  value={field.label}
                  onChange={(e) => handleUpdateField(field.id, { label: e.target.value })}
                  className="flex-1 text-xs bg-background border border-gray-200 rounded px-2 py-1 text-ink focus:outline-none focus:border-ink"
                  placeholder="Field Label"
                />
                <select
                  value={field.type}
                  onChange={(e) =>
                    handleUpdateField(field.id, { type: e.target.value as CustomFieldType })
                  }
                  className="text-xs bg-background border border-gray-200 rounded px-2 py-1 text-ink focus:outline-none focus:border-ink"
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
                  className="text-gray-400 hover:text-red-500 p-1"
                  title="Remove field"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={handleAddField}
            icon={<Plus className="w-3 h-3" />}
            className="w-full text-xs"
          >
            Add Field
          </Button>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-2 pt-3 border-t border-gray-200">
          <Button type="button" variant="ghost" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            disabled={!title.trim() || fields.length === 0 || Boolean(titleError) || hasFieldLabelErrors}
            icon={<Save className="w-3.5 h-3.5" />}
          >
            Save Changes
          </Button>
        </div>
      </form>
    </Modal>
  );
};
