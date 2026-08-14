import React from 'react';
import { CustomFieldDefinition } from '../../../features/resume/types/customSection';
import { FormField } from '../../ui/FormField';
import { BulletListEditor } from '../BulletListEditor';
import { toInputDateFormat } from '../../../features/resume/utils/dateUtils';

interface CustomSectionEditorProps {
  fields: CustomFieldDefinition[];
  values: Record<string, any>;
  onChange: (values: Record<string, any>) => void;
}

export const CustomSectionEditor: React.FC<CustomSectionEditorProps> = ({
  fields,
  values,
  onChange,
}) => {
  const handleFieldChange = (fieldId: string, value: any) => {
    onChange({
      ...values,
      [fieldId]: value,
    });
  };

  return (
    <div className="space-y-3">
      {fields.map((field) => {
        const rawValue = values[field.id];

        if (field.type === 'bullets') {
          const bullets = Array.isArray(rawValue)
            ? rawValue
            : typeof rawValue === 'string' && rawValue.trim()
            ? [rawValue]
            : [''];

          return (
            <div key={field.id} className="space-y-1.5 pt-1">
              <label className="block text-[10px] font-mono uppercase tracking-wider text-gray-500 font-medium">
                {field.label}
              </label>
              <BulletListEditor
                bullets={bullets}
                onChange={(newBullets) => handleFieldChange(field.id, newBullets)}
                placeholder={field.placeholder || 'Describe accomplishment or responsibility...'}
              />
            </div>
          );
        }

        if (field.type === 'date') {
          return (
            <FormField
              key={field.id}
              type="date"
              label={field.label}
              value={toInputDateFormat(rawValue as string)}
              onChange={(val) => handleFieldChange(field.id, val)}
              placeholder={field.placeholder}
              required={field.required}
            />
          );
        }

        if (field.type === 'dateRange' || field.type === 'location') {
          return (
            <FormField
              key={field.id}
              type="text"
              label={field.label}
              value={typeof rawValue === 'string' ? rawValue : ''}
              onChange={(val) => handleFieldChange(field.id, val)}
              placeholder={field.placeholder || (field.type === 'dateRange' ? 'e.g. Jan 2023 – Present' : 'e.g. Metro Region / Remote')}
              required={field.required}
            />
          );
        }

        return (
          <FormField
            key={field.id}
            type={field.type}
            label={field.label}
            value={rawValue !== undefined ? rawValue : ''}
            onChange={(val) => handleFieldChange(field.id, val)}
            placeholder={field.placeholder || `Enter ${field.label.toLowerCase()}...`}
            required={field.required}
            options={field.options}
            min={field.min}
            max={field.max}
            step={field.step}
          />
        );
      })}
    </div>
  );
};
