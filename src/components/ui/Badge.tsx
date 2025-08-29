import React from 'react';
import { cn } from '@/lib/utils';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'info' | 'purple';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  icon?: React.ReactNode;
  rounded?: 'full' | 'lg' | 'md';
}

const Badge: React.FC<BadgeProps> = ({ 
  children, 
  variant = 'default', 
  size = 'md',
  className,
  icon,
  rounded = 'full'
}) => {
  const baseClasses = 'inline-flex items-center font-medium transition-all duration-200';
  
  const variants = {
    default: 'bg-gray-100 text-gray-800 border border-gray-200',
    primary: 'bg-primary-navy text-white border border-primary-navy',
    secondary: 'bg-gray-100 text-gray-700 border border-gray-200',
    success: 'bg-success-green text-white border border-success-green',
    warning: 'bg-warning-amber text-white border border-warning-amber',
    danger: 'bg-error-red text-white border border-error-red',
    info: 'bg-primary-blue-light text-white border border-primary-blue-light',
    purple: 'bg-special-purple text-white border border-special-purple'
  };
  
  const sizes = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-1.5 text-sm',
    lg: 'px-4 py-2 text-base'
  };

  const iconSizes = {
    sm: 'w-3 h-3',
    md: 'w-4 h-4',
    lg: 'w-5 h-5'
  };

  const roundedClasses = {
    full: 'rounded-full',
    lg: 'rounded-lg',
    md: 'rounded-md'
  };
  
  return (
    <span
      className={cn(
        baseClasses,
        variants[variant],
        sizes[size],
        roundedClasses[rounded],
        'hover:shadow-sm',
        className
      )}
    >
      {icon && (
        <span className={cn("mr-1.5", iconSizes[size])}>
          {icon}
        </span>
      )}
      {children}
    </span>
  );
};

export default Badge;

