import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

interface SidebarProps {
  userRole: 'nurse' | 'head-nurse';
  isCollapsed?: boolean;
  className?: string;
}

const Sidebar: React.FC<SidebarProps> = ({ userRole, isCollapsed = false, className }) => {
  const pathname = usePathname();

  const nurseNavItems = [
    { href: '/nurse/dashboard', label: 'แดชบอร์ด', icon: '🏠', description: 'ภาพรวมการทำงาน' },
    { href: '/nurse/schedule', label: 'ตารางเวร', icon: '📅', description: 'ดูตารางเวรของตัวเอง' },
    { href: '/nurse/leave-request', label: 'ขอลา', icon: '📝', description: 'ส่งคำขอลา' }
  ];

  const headNurseNavItems = [
    { href: '/head-nurse/dashboard', label: 'แดชบอร์ด', icon: '🏠', description: 'ภาพรวมการจัดการ' },
    { href: '/head-nurse/shifts', label: 'สร้างเวร', icon: '➕', description: 'สร้างตารางเวรใหม่' },
    { href: '/head-nurse/assignments', label: 'จัดเวร', icon: '👥', description: 'จัดสรรพยาบาลเข้ากับเวร' },
    { href: '/head-nurse/leave-requests', label: 'อนุมัติคำขอ', icon: '✅', description: 'อนุมัติคำขอลา' }
  ];

  const navItems = userRole === 'nurse' ? nurseNavItems : headNurseNavItems;

  return (
    <aside className={cn(
      'bg-white border-r border-gray-200 h-[calc(100vh-80px)] transition-all duration-300 ease-in-out',
      'lg:sticky lg:top-20',
      isCollapsed ? 'w-16' : 'w-64',
      className
    )}>
      {/* Sidebar Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-center">
          {!isCollapsed ? (
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-primary-600 to-primary-700 rounded-xl flex items-center justify-center">
                <span className="text-white text-lg font-bold">M</span>
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900">MediAct</h2>
                <p className="text-xs text-gray-500 capitalize">{userRole === 'nurse' ? 'พยาบาล' : 'หัวหน้าพยาบาล'}</p>
              </div>
            </div>
          ) : (
            <div className="w-10 h-10 bg-gradient-to-br from-primary-600 to-primary-700 rounded-xl flex items-center justify-center">
              <span className="text-white text-lg font-bold">M</span>
            </div>
          )}
        </div>
      </div>
      
      {/* Navigation */}
      <nav className="p-4 space-y-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'group flex items-center px-3 py-3 rounded-xl transition-all duration-200 relative overflow-hidden',
                isActive
                  ? 'bg-gradient-to-r from-primary-50 to-primary-100 text-primary-700 border-r-2 border-primary-600 shadow-sm'
                  : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900 hover:shadow-sm'
              )}
            >
              {/* Active indicator */}
              {isActive && (
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary-600 rounded-r-full" />
              )}
              
              {/* Icon */}
              <span className={cn(
                'text-lg transition-transform duration-200',
                isCollapsed ? 'mx-auto' : 'mr-3',
                isActive ? 'scale-110' : 'group-hover:scale-110'
              )}>
                {item.icon}
              </span>
              
              {/* Text content */}
              {!isCollapsed && (
                <div className="flex-1 min-w-0">
                  <span className={cn(
                    'font-medium block',
                    isActive ? 'text-primary-700' : 'text-gray-700'
                  )}>
                    {item.label}
                  </span>
                  <span className={cn(
                    'text-xs block mt-0.5',
                    isActive ? 'text-primary-600' : 'text-gray-500'
                  )}>
                    {item.description}
                  </span>
                </div>
              )}
              
              {/* Hover effect overlay */}
              <div className={cn(
                'absolute inset-0 bg-gradient-to-r from-primary-500/5 to-transparent opacity-0 transition-opacity duration-200',
                'group-hover:opacity-100'
              )} />
            </Link>
          );
        })}
      </nav>
      
      {/* Sidebar Footer */}
      {!isCollapsed && (
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200 bg-gray-50">
          <div className="text-center">
            <p className="text-xs text-gray-500">
              MediAct v2.0
            </p>
          </div>
        </div>
      )}
    </aside>
  );
};

export default Sidebar;

