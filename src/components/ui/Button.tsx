import React, { ButtonHTMLAttributes, forwardRef } from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  icon?: React.ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'secondary', size = 'sm', icon, children, disabled, ...props }, ref) => {
    const baseStyles =
      'inline-flex items-center justify-center font-medium transition-[transform,background-color,border-color,color,box-shadow,opacity] duration-150 ease-[var(--ease-smooth-out)] active:scale-[0.97] disabled:opacity-40 disabled:pointer-events-none disabled:active:scale-100 select-none cursor-pointer';

    const sizeStyles = {
      xs: 'text-[11px] px-2 py-1 gap-1 rounded tracking-tight',
      sm: 'text-xs px-2.5 py-1.5 gap-1.5 rounded-md font-medium',
      md: 'text-sm px-3.5 py-2 gap-2 rounded-md font-medium',
      lg: 'text-base px-4.5 py-2.5 gap-2.5 rounded-lg font-medium',
    };

    const variantStyles = {
      primary: 'bg-ink text-background hover:bg-neutral-800 dark:hover:bg-neutral-200 border border-transparent shadow-sm',
      secondary: 'bg-gray-50 dark:bg-gray-100 text-ink border border-gray-200 hover:bg-gray-100 dark:hover:bg-gray-200/60 shadow-bryl-card',
      outline: 'bg-transparent text-ink border border-gray-200 hover:bg-gray-50 dark:hover:bg-gray-100',
      ghost: 'bg-transparent text-gray-500 hover:text-ink hover:bg-gray-100/60 dark:hover:bg-gray-100/40 border border-transparent',
      danger: 'bg-transparent text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 border border-transparent',
    };

    return (
      <button
        ref={ref}
        disabled={disabled}
        className={twMerge(clsx(baseStyles, sizeStyles[size], variantStyles[variant], className))}
        {...props}
      >
        {icon && <span className="shrink-0">{icon}</span>}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';
