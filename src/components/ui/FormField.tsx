import React from 'react';
import { Input } from './Input';
import { Textarea } from './Textarea';
import { Select, SelectOption } from './Select';
import { Checkbox } from './Checkbox';
import { formatResumeDate } from '../../features/resume/utils/dateUtils';

export type FormFieldType =
  | 'text'
  | 'textarea'
  | 'date'
  | 'number'
  | 'email'
  | 'tel'
  | 'url'
  | 'checkbox'
  | 'select';

export interface FormFieldProps {
  type: FormFieldType;
  name?: string;
  label?: string;
  value: any;
  onChange: (value: any) => void;
  placeholder?: string;
  helperText?: string;
  error?: string;
  disabled?: boolean;
  required?: boolean;
  options?: SelectOption[];
  min?: number | string;
  max?: number | string;
  step?: number | string;
  rows?: number;
  autoResize?: boolean;
  className?: string;
  id?: string;
}

export const FormField: React.FC<FormFieldProps> = ({
  type,
  name,
  label,
  value,
  onChange,
  placeholder,
  helperText,
  error,
  disabled = false,
  required = false,
  options = [],
  min,
  max,
  step,
  rows = 2,
  autoResize = true,
  className,
  id,
}) => {
  const fieldId = id || name;

  switch (type) {
    case 'textarea':
      return (
        <Textarea
          id={fieldId}
          name={name}
          label={label}
          value={typeof value === 'string' ? value : ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          error={error}
          disabled={disabled}
          required={required}
          rows={rows}
          autoResize={autoResize}
          className={className}
        />
      );

    case 'date': {
      // Normalize value for native HTML5 date input (must be YYYY-MM-DD or empty string)
      const rawDateStr = typeof value === 'string' ? value.trim() : '';
      const isIso = /^\d{4}-\d{2}-\d{2}$/.test(rawDateStr);
      const isMonth = /^\d{4}-\d{2}$/.test(rawDateStr);
      const dateInputValue = isIso ? rawDateStr : isMonth ? `${rawDateStr}-01` : '';

      const formattedPreview = rawDateStr ? formatResumeDate(rawDateStr) : null;
      const combinedHelper = helperText
        ? helperText
        : formattedPreview && formattedPreview !== dateInputValue
        ? `Output: ${formattedPreview}`
        : undefined;

      return (
        <Input
          id={fieldId}
          name={name}
          type="date"
          label={label}
          value={dateInputValue}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          helperText={combinedHelper}
          error={error}
          disabled={disabled}
          required={required}
          min={min}
          max={max}
          className={className}
        />
      );
    }

    case 'number':
      return (
        <Input
          id={fieldId}
          name={name}
          type="number"
          label={label}
          value={value !== undefined && value !== null ? value : ''}
          onChange={(e) => {
            const val = e.target.value;
            onChange(val === '' ? '' : Number(val));
          }}
          placeholder={placeholder}
          helperText={helperText}
          error={error}
          disabled={disabled}
          required={required}
          min={min}
          max={max}
          step={step}
          className={className}
        />
      );

    case 'email':
      return (
        <Input
          id={fieldId}
          name={name}
          type="email"
          inputMode="email"
          label={label}
          value={typeof value === 'string' ? value : ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder || 'e.g. juan.delacruz@gmail.com'}
          helperText={helperText}
          error={error}
          disabled={disabled}
          required={required}
          className={className}
        />
      );

    case 'tel':
      return (
        <Input
          id={fieldId}
          name={name}
          type="tel"
          inputMode="tel"
          label={label}
          value={typeof value === 'string' ? value : ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder || 'e.g. +63 917 123 4567'}
          helperText={helperText}
          error={error}
          disabled={disabled}
          required={required}
          className={className}
        />
      );

    case 'url':
      return (
        <Input
          id={fieldId}
          name={name}
          type="url"
          inputMode="url"
          label={label}
          value={typeof value === 'string' ? value : ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder || 'e.g. https://github.com/juandelacruz'}
          helperText={helperText}
          error={error}
          disabled={disabled}
          required={required}
          className={className}
        />
      );

    case 'checkbox':
      return (
        <Checkbox
          id={fieldId}
          name={name}
          label={label || placeholder || ''}
          checked={Boolean(value)}
          onChange={(checked) => onChange(checked)}
          helperText={helperText}
          error={error}
          disabled={disabled}
          className={className}
        />
      );

    case 'select':
      return (
        <Select
          id={fieldId}
          name={name}
          label={label}
          value={typeof value === 'string' ? value : ''}
          onChange={(e) => onChange(e.target.value)}
          options={options}
          placeholder={placeholder}
          helperText={helperText}
          error={error}
          disabled={disabled}
          required={required}
          className={className}
        />
      );

    case 'text':
    default:
      return (
        <Input
          id={fieldId}
          name={name}
          type="text"
          label={label}
          value={typeof value === 'string' || typeof value === 'number' ? String(value) : ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          helperText={helperText}
          error={error}
          disabled={disabled}
          required={required}
          className={className}
        />
      );
  }
};
