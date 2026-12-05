import React from 'react';
import { CustomFieldDefinition } from '../../../features/resume/types/customSection';
import { FormField } from '../../ui/FormField';
import { BulletListEditor } from '../BulletListEditor';
import { toInputDateFormat } from '../../../features/resume/utils/dateUtils';
import { useResumeStore } from '../../../features/resume/store/resumeStore';
import {
  validateEmailField,
  validateNumberField,
  validatePhoneField,
  validateTextField,
  validateUrlField,
  validateYearField,
} from '../../../features/resume/utils/validation';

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
  const allowedWords = useResumeStore((state) => state.allowedWords);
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

        if (field.type === 'dateRange') {
          return (
            <FormField
              key={field.id}
              type="text"
              label={field.label}
              value={typeof rawValue === 'string' ? rawValue : ''}
              onChange={(val) => handleFieldChange(field.id, val)}
              placeholder={field.placeholder || 'e.g. Jan 2023 – Present'}
              error={validateYearField(typeof rawValue === 'string' ? rawValue : '') || undefined}
              required={field.required}
            />
          );
        }

        if (field.type === 'location') {
          const textVal = typeof rawValue === 'string' ? rawValue : '';
          return (
            <FormField
              key={field.id}
              type="text"
              label={field.label}
              value={textVal}
              onChange={(val) => handleFieldChange(field.id, val)}
              placeholder={field.placeholder || 'e.g. Metro Region / Remote'}
              error={validateTextField(textVal, { maxLength: 150, disallowPureNumbers: true, allowedWords }) || undefined}
              required={field.required}
            />
          );
        }

        let fieldError: string | null = null;
        if (field.type === 'email') {
          fieldError = validateEmailField(String(rawValue ?? ''));
        } else if (field.type === 'tel') {
          fieldError = validatePhoneField(String(rawValue ?? ''));
        } else if (field.type === 'url') {
          fieldError = validateUrlField(String(rawValue ?? ''));
        } else if (field.type === 'number') {
          fieldError = validateNumberField(rawValue, { min: field.min, max: field.max });
        } else if (typeof rawValue === 'string') {
          fieldError = validateTextField(rawValue, { maxLength: 2000, allowedWords });
        }

        return (
          <FormField
            key={field.id}
            type={field.type}
            label={field.label}
            value={rawValue !== undefined ? rawValue : ''}
            onChange={(val) => handleFieldChange(field.id, val)}
            placeholder={field.placeholder || `Enter ${field.label.toLowerCase()}...`}
            error={fieldError || undefined}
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
