import React from 'react';
import { cn } from '@/lib/utils';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
  padding?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
  shadow?: 'none' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  variant?: 'default' | 'elevated' | 'outlined' | 'gradient' | 'medical';
  hover?: boolean;
  gradient?: 'primary' | 'success' | 'warning' | 'danger' | 'purple';
  onClick?: () => void;
}

const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ 
    children,
    className, 
    padding = 'md', 
    shadow = 'md', 
    variant = 'default',
    hover = false,
    gradient,
    onClick,
    ...props 
  }, ref) => {
    const paddingClasses = {
      none: '',
      sm: 'p-3',
      md: 'p-4',
      lg: 'p-6',
      xl: 'p-8'
    };

    const shadowClasses = {
      none: '',
      sm: 'shadow-sm',
      md: 'shadow-md',
      lg: 'shadow-lg',
      xl: 'shadow-xl',
      '2xl': 'shadow-2xl'
    };

    const variantClasses = {
      default: 'bg-white border border-gray-200',
      elevated: 'bg-white shadow-lg border-0',
      outlined: 'bg-transparent border-2 border-gray-200',
      gradient: 'bg-gradient-to-br from-blue-50 to-indigo-100 border-0',
      medical: 'bg-white rounded-xl shadow-sm border border-gray-100'
    };

    const hoverClasses = hover ? 'card-hover' : '';

    const gradientClasses = gradient ? `gradient-${gradient}` : '';

    return (
      <div
        ref={ref}
        className={cn(
          'rounded-xl transition-all duration-300',
          paddingClasses[padding],
          shadowClasses[shadow],
          variantClasses[variant],
          hoverClasses,
          gradientClasses,
          onClick ? 'cursor-pointer' : '',
          className
        )}
        onClick={onClick}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = 'Card';

// Enhanced Card Components
export const CardHeader: React.FC<{
  children: React.ReactNode;
  className?: string;
  actions?: React.ReactNode;
}> = ({ children, className, actions }) => (
  <div className={cn('flex items-center justify-between pb-4', className)}>
    <div className="flex-1">{children}</div>
    {actions && <div className="flex items-center space-x-2">{actions}</div>}
  </div>
);

export const CardTitle: React.FC<{
  children: React.ReactNode;
  className?: string;
  level?: 1 | 2 | 3 | 4;
}> = ({ children, className, level = 3 }) => {
  const baseClasses = 'font-semibold text-gray-900';
  const sizeClasses = {
    1: 'text-2xl',
    2: 'text-xl',
    3: 'text-lg',
    4: 'text-base'
  };
  
  if (level === 1) {
    return <h1 className={cn(baseClasses, sizeClasses[1], className)}>{children}</h1>;
  } else if (level === 2) {
    return <h2 className={cn(baseClasses, sizeClasses[2], className)}>{children}</h2>;
  } else if (level === 3) {
    return <h3 className={cn(baseClasses, sizeClasses[3], className)}>{children}</h3>;
  } else {
    return <h4 className={cn(baseClasses, sizeClasses[4], className)}>{children}</h4>;
  }
};

export const CardSubtitle: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className }) => (
  <p className={cn('text-sm text-gray-600 mt-1', className)}>
    {children}
  </p>
);

export const CardContent: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className }) => (
  <div className={cn('', className)}>
    {children}
  </div>
);

export const CardFooter: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className }) => (
  <div className={cn('pt-4 border-t border-gray-200', className)}>
    {children}
  </div>
);

export default Card;

