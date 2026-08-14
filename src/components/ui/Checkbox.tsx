import { InputHTMLAttributes, forwardRef } from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'onChange'> {
  label: string;
  error?: string;
  helperText?: string;
  checked?: boolean;
  onChange?: (checked: boolean) => void;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, label, error, helperText, checked, onChange, id, disabled, ...props }, ref) => {
    const checkboxId = id || `cb-${Math.random().toString(36).substring(2, 9)}`;

    return (
      <div className="space-y-1">
        <label
          htmlFor={checkboxId}
          className={clsx(
            'flex items-center gap-2 cursor-pointer select-none text-xs text-ink/90 font-medium',
            disabled && 'opacity-50 cursor-not-allowed'
          )}
        >
          <input
            id={checkboxId}
            ref={ref}
            type="checkbox"
            checked={!!checked}
            disabled={disabled}
            onChange={(e) => onChange?.(e.target.checked)}
            className={twMerge(
              clsx(
                'w-3.5 h-3.5 rounded border-gray-300 dark:border-gray-600 text-ink focus:ring-1 focus:ring-ink/20 transition-all duration-150',
                error && 'border-red-500',
                className
              )
            )}
            {...props}
          />
          <span className="text-[11.5px] text-gray-700 dark:text-gray-300">{label}</span>
        </label>
        {helperText && !error && (
          <p className="text-[10px] text-gray-400 pl-5.5">{helperText}</p>
        )}
        {error && <p className="text-[10px] text-red-500 font-medium pl-5.5">{error}</p>}
      </div>
    );
  }
);

Checkbox.displayName = 'Checkbox';
