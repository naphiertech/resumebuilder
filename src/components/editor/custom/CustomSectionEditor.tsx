import React from 'react';
import { CustomFieldDefinition } from '../../../features/resume/types/customSection';
import { Input } from '../../ui/Input';
import { Textarea } from '../../ui/Textarea';
import { BulletListEditor } from '../BulletListEditor';

interface CustomSectionEditorProps {
  fields: CustomFieldDefinition[];
  values: Record<string, string | string[]>;
  onChange: (values: Record<string, string | string[]>) => void;
}

export const CustomSectionEditor: React.FC<CustomSectionEditorProps> = ({
  fields,
  values,
  onChange,
}) => {
  const handleFieldChange = (fieldId: string, value: string | string[]) => {
    onChange({
      ...values,
      [fieldId]: value,
    });
  };

  return (
    <div className="space-y-3">
      {fields.map((field) => {
        const rawValue = values[field.id];

        switch (field.type) {
          case 'text':
          case 'url':
          case 'location':
          case 'date':
            return (
              <Input
                key={field.id}
                label={field.label}
                value={(rawValue as string) || ''}
                onChange={(e) => handleFieldChange(field.id, e.target.value)}
                placeholder={field.placeholder || `Enter ${field.label.toLowerCase()}...`}
                type={field.type === 'url' ? 'url' : 'text'}
              />
            );

          case 'dateRange':
            return (
              <div key={field.id} className="space-y-1">
                <label className="block text-[10px] font-mono uppercase tracking-wider text-gray-500 font-medium">
                  {field.label}
                </label>
                <Input
                  value={(rawValue as string) || ''}
                  onChange={(e) => handleFieldChange(field.id, e.target.value)}
                  placeholder={field.placeholder || 'e.g. Jan 2023 – Present'}
                />
              </div>
            );

          case 'textarea':
            return (
              <Textarea
                key={field.id}
                label={field.label}
                rows={2}
                value={(rawValue as string) || ''}
                onChange={(e) => handleFieldChange(field.id, e.target.value)}
                placeholder={field.placeholder || `Enter ${field.label.toLowerCase()}...`}
              />
            );

          case 'bullets':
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

          default:
            return (
              <Input
                key={field.id}
                label={field.label}
                value={(rawValue as string) || ''}
                onChange={(e) => handleFieldChange(field.id, e.target.value)}
                placeholder={field.placeholder || `Enter ${field.label.toLowerCase()}...`}
              />
            );
        }
      })}
    </div>
  );
};
