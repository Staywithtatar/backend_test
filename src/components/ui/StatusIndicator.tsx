import React from 'react';
import { cn } from '@/lib/utils';

interface StatusIndicatorProps {
  status: 'approved' | 'pending' | 'rejected' | 'active' | 'inactive' | 'assigned' | 'available' | 'on-leave';
  withDot?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const StatusIndicator: React.FC<StatusIndicatorProps> = ({
  status,
  withDot = true,
  size = 'md',
  className
}) => {
  const statusConfig = {
    approved: {
      color: 'text-success-green',
      bgColor: 'bg-success-green',
      label: 'อนุมัติแล้ว',
      dotColor: 'bg-success-green'
    },
    pending: {
      color: 'text-warning-amber',
      bgColor: 'bg-warning-amber',
      label: 'รอการอนุมัติ',
      dotColor: 'bg-warning-amber'
    },
    rejected: {
      color: 'text-error-red',
      bgColor: 'bg-error-red',
      label: 'ไม่อนุมัติ',
      dotColor: 'bg-error-red'
    },
    active: {
      color: 'text-success-green',
      bgColor: 'bg-success-green',
      label: 'ใช้งาน',
      dotColor: 'bg-success-green'
    },
    inactive: {
      color: 'text-gray-500',
      bgColor: 'bg-gray-500',
      label: 'ไม่ใช้งาน',
      dotColor: 'bg-gray-500'
    },
    assigned: {
      color: 'text-primary-navy',
      bgColor: 'bg-primary-navy',
      label: 'กำหนดเวรแล้ว',
      dotColor: 'bg-primary-navy'
    },
    available: {
      color: 'text-success-green',
      bgColor: 'bg-success-green',
      label: 'พร้อมปฏิบัติงาน',
      dotColor: 'bg-success-green'
    },
    'on-leave': {
      color: 'text-warning-amber',
      bgColor: 'bg-warning-amber',
      label: 'ลาพัก',
      dotColor: 'bg-warning-amber'
    }
  };

  const sizeClasses = {
    sm: 'text-xs px-2 py-1',
    md: 'text-sm px-3 py-1.5',
    lg: 'text-base px-4 py-2'
  };

  const dotSizes = {
    sm: 'w-2 h-2',
    md: 'w-2.5 h-2.5',
    lg: 'w-3 h-3'
  };

  const config = statusConfig[status];

  return (
    <div className={cn(
      'inline-flex items-center font-medium rounded-full',
      sizeClasses[size],
      config.bgColor,
      'text-white',
      className
    )}>
      {withDot && (
        <span className={cn(
          'rounded-full mr-2',
          dotSizes[size],
          config.dotColor
        )} />
      )}
      {config.label}
    </div>
  );
};

export default StatusIndicator;
