import { InputHTMLAttributes, forwardRef, useId } from 'react';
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
    const reactId = useId();
    const checkboxId = id || `cb-${reactId}`;
    const isChecked = !!checked;

    return (
      <div className="space-y-1">
        <label
          htmlFor={checkboxId}
          className={clsx(
            'inline-flex items-center gap-2 cursor-pointer select-none text-xs text-ink/90 font-medium group',
            disabled && 'opacity-50 cursor-not-allowed'
          )}
        >
          <span className="relative inline-flex items-center justify-center shrink-0">
            <input
              id={checkboxId}
              ref={ref}
              type="checkbox"
              checked={isChecked}
              disabled={disabled}
              onChange={(e) => onChange?.(e.target.checked)}
              className="peer sr-only"
              {...props}
            />
            <span
              aria-checked={isChecked ? 'true' : 'false'}
              aria-hidden="true"
              className={twMerge(
                clsx(
                  't-check w-4 h-4 rounded border flex items-center justify-center peer-focus-visible:ring-2 peer-focus-visible:ring-ink/20',
                  isChecked
                    ? 'bg-ink border-ink text-background'
                    : 'bg-background border-gray-300 dark:border-gray-600 group-hover:border-gray-400',
                  error && 'border-red-500',
                  className
                )
              )}
            >
              <svg
                viewBox="0 0 12 12"
                fill="none"
                className="w-2.5 h-2.5 stroke-current"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M2 6.2L4.8 9L10 3" />
              </svg>
            </span>
          </span>
          <span className="text-[11.5px] text-gray-700 dark:text-gray-300">{label}</span>
        </label>
        {helperText && !error && (
          <p className="text-[10px] text-gray-400 pl-6">{helperText}</p>
        )}
        {error && <p className="text-[10px] text-red-500 font-medium pl-6">{error}</p>}
      </div>
    );
  }
);

Checkbox.displayName = 'Checkbox';
