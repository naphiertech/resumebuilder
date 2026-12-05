import { InputHTMLAttributes, forwardRef } from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  errorAction?: { label: string; onClick: () => void };
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, helperText, errorAction, id, ...props }, ref) => {
    const inputId = id || props.name;

    return (
      <div className="w-full space-y-1">
        {label && (
          <label
            htmlFor={inputId}
            className="block font-mono text-[10.5px] uppercase tracking-wider text-gray-500 font-medium"
          >
            {label}
          </label>
        )}
        <input
          id={inputId}
          ref={ref}
          className={twMerge(
            clsx(
              'w-full px-2.5 py-1.5 text-xs bg-gray-50 dark:bg-gray-100/50 text-ink border border-gray-200 rounded-md',
              'placeholder:text-gray-400 focus:outline-none focus:border-ink/80 focus:ring-1 focus:ring-ink/20 transition-all duration-150',
              error && 'border-red-500 focus:border-red-500 focus:ring-red-500/20',
              className
            )
          )}
          {...props}
        />
        {helperText && !error && (
          <p className="text-[10px] text-gray-400">{helperText}</p>
        )}
        {error && (
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <p className="text-[10px] text-red-500 font-medium">{error}</p>
            {errorAction && (
              <button
                type="button"
                onClick={errorAction.onClick}
                className="font-mono text-[9.5px] px-1.5 py-0.5 rounded border border-gray-300 dark:border-gray-700 bg-background hover:border-ink text-ink transition-colors shrink-0"
              >
                {errorAction.label}
              </button>
            )}
          </div>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
