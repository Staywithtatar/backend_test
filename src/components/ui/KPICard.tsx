import React from 'react';
import { cn } from '@/lib/utils';
import Card from './Card';

interface KPICardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: 'up' | 'down' | 'stable';
  percentage?: string;
  icon: React.ReactNode;
  color?: 'primary' | 'success' | 'warning' | 'danger' | 'purple';
  onClick?: () => void;
  className?: string;
}

const KPICard: React.FC<KPICardProps> = ({
  title,
  value,
  subtitle,
  trend,
  percentage,
  icon,
  color = 'primary',
  onClick,
  className
}) => {
  const iconBgClasses = {
    primary: 'bg-primary-navy text-white',
    success: 'bg-success-green text-white',
    warning: 'bg-warning-amber text-white',
    danger: 'bg-error-red text-white',
    purple: 'bg-special-purple text-white'
  };

  const trendColors = {
    up: 'text-success-green',
    down: 'text-error-red',
    stable: 'text-gray-500'
  };

  const trendIcons = {
    up: '↗',
    down: '↘',
    stable: '→'
  };

  return (
    <Card
      className={cn(
        'p-6 cursor-pointer transition-all duration-300 hover:shadow-xl hover:-translate-y-1',
        onClick ? 'hover:shadow-xl' : '',
        className
      )}
      hover
      onClick={onClick}
    >
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
          <div className="flex items-baseline space-x-2">
            <p className="text-3xl font-bold text-gray-900">{value}</p>
            {trend && percentage && (
              <span className={cn(
                'text-sm font-medium flex items-center',
                trendColors[trend]
              )}>
                {trendIcons[trend]} {percentage}
              </span>
            )}
          </div>
          {subtitle && (
            <p className="text-sm text-gray-500 mt-1">{subtitle}</p>
          )}
        </div>
        <div className={cn(
          'w-12 h-12 rounded-xl flex items-center justify-center',
          iconBgClasses[color]
        )}>
          <span className="text-2xl">{icon}</span>
        </div>
      </div>
    </Card>
  );
};

export default KPICard;
