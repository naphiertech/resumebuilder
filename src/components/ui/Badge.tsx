import React from 'react';
import { clsx } from 'clsx';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'inverted' | 'outline' | 'subtle';
  size?: 'xs' | 'sm';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'default',
  size = 'xs',
  className,
}) => {
  const baseStyles = 'inline-flex items-center font-mono uppercase font-semibold tracking-wider rounded-full select-none';

  const sizeStyles = {
    xs: 'text-[9px] px-1.5 py-0.5',
    sm: 'text-[10px] px-2 py-0.5',
  };

  const variantStyles = {
    default: 'bg-gray-100 dark:bg-gray-200 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-300',
    inverted: 'bg-ink text-background',
    outline: 'bg-transparent text-gray-500 border border-gray-300 dark:border-gray-300',
    subtle: 'bg-gray-50 dark:bg-gray-100/60 text-gray-500',
  };

  return (
    <span className={clsx(baseStyles, sizeStyles[size], variantStyles[variant], className)}>
      {children}
    </span>
  );
};
