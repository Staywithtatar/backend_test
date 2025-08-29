import React from 'react';
import { cn } from '@/lib/utils';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success' | 'warning';
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  loading?: boolean;
  children: React.ReactNode;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ 
    className, 
    variant = 'primary', 
    size = 'md', 
    loading = false, 
    children, 
    disabled, 
    icon,
    iconPosition = 'left',
    ...props 
  }, ref) => {
    const baseClasses = 'inline-flex items-center justify-center rounded-lg font-medium transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed relative overflow-hidden group';
    
    const variants = {
      primary: 'bg-primary-navy text-white hover:bg-primary-gradient-start focus:ring-primary-navy shadow-sm hover:shadow-lg hover:-translate-y-0.5',
      secondary: 'bg-gray-100 text-gray-700 hover:bg-gray-200 focus:ring-gray-500 shadow-sm hover:shadow-md',
      outline: 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 hover:border-gray-400 focus:ring-primary-navy shadow-sm hover:shadow-md',
      ghost: 'text-gray-700 hover:bg-gray-100 hover:text-gray-900 focus:ring-gray-500',
      danger: 'bg-error-red text-white hover:bg-red-700 focus:ring-error-red shadow-sm hover:shadow-lg hover:-translate-y-0.5',
      success: 'bg-success-green text-white hover:bg-emerald-700 focus:ring-success-green shadow-sm hover:shadow-lg hover:-translate-y-0.5',
      warning: 'bg-warning-amber text-white hover:bg-amber-700 focus:ring-warning-amber shadow-sm hover:shadow-lg hover:-translate-y-0.5'
    };
    
    const sizes = {
      xs: 'px-2 py-1 text-xs',
      sm: 'px-3 py-2 text-sm',
      md: 'px-4 py-2.5 text-sm',
      lg: 'px-6 py-3 text-base',
      xl: 'px-8 py-4 text-lg'
    };

    const iconSizes = {
      xs: 'w-3 h-3',
      sm: 'w-4 h-4',
      md: 'w-4 h-4',
      lg: 'w-5 h-5',
      xl: 'w-6 h-6'
    };
    
    return (
      <button
        className={cn(
          baseClasses,
          variants[variant],
          sizes[size],
          className
        )}
        ref={ref}
        disabled={disabled || loading}
        {...props}
      >
        {/* Loading Spinner */}
        {loading && (
          <svg className={cn("animate-spin -ml-1 mr-2", iconSizes[size])} fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
        )}

        {/* Left Icon */}
        {!loading && icon && iconPosition === 'left' && (
          <span className={cn("mr-2", iconSizes[size])}>
            {icon}
          </span>
        )}

        {/* Button Text */}
        <span className="relative z-10">{children}</span>

        {/* Right Icon */}
        {!loading && icon && iconPosition === 'right' && (
          <span className={cn("ml-2", iconSizes[size])}>
            {icon}
          </span>
        )}

        {/* Enhanced Hover Effect Overlay */}
        <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      </button>
    );
  }
);

Button.displayName = 'Button';

export default Button;

