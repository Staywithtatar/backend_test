import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { leaveRequestsApi } from '@/lib/api';
import { 
  HomeIcon, 
  CalendarIcon, 
  DocumentTextIcon, 
  PlusIcon, 
  UsersIcon, 
  CheckCircleIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';

interface SidebarProps {
  userRole: 'nurse' | 'head-nurse';
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  userName: string;
  className?: string;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  userRole, 
  sidebarOpen, 
  setSidebarOpen,
  userName,
  className 
}) => {
  const pathname = usePathname();
  const [pendingRequestsCount, setPendingRequestsCount] = useState<number>(0);

  const nurseNavItems = [
    { 
      href: '/nurse/dashboard', 
      label: 'แดชบอร์ด', 
      icon: HomeIcon, 
      description: 'ภาพรวมการทำงาน',
      badge: null
    },
    { 
      href: '/nurse/schedule', 
      label: 'ตารางเวร', 
      icon: CalendarIcon, 
      description: 'ดูตารางเวรของตัวเอง',
      badge: null
    },
    { 
      href: '/nurse/leave-request', 
      label: 'ขอลา', 
      icon: DocumentTextIcon, 
      description: 'ส่งคำขอลา',
      badge: null
    }
  ];

  const headNurseNavItems = [
    { 
      href: '/head-nurse/dashboard', 
      label: 'แดชบอร์ด', 
      icon: HomeIcon, 
      description: 'ภาพรวมการจัดการ',
      badge: null
    },
    { 
      href: '/head-nurse/shifts', 
      label: 'สร้างเวร', 
      icon: PlusIcon, 
      description: 'สร้างตารางเวรใหม่',
      badge: null
    },
    { 
      href: '/head-nurse/assignments', 
      label: 'จัดเวร', 
      icon: UsersIcon, 
      description: 'จัดสรรพยาบาลเข้ากับเวร',
      badge: null
    },
    { 
      href: '/head-nurse/leave-requests', 
      label: 'อนุมัติคำขอ', 
      icon: CheckCircleIcon, 
      description: 'อนุมัติคำขอลา',
      badge: pendingRequestsCount > 0 ? pendingRequestsCount : null
    }
  ];

  const navItems = userRole === 'nurse' ? nurseNavItems : headNurseNavItems;

  const isActive = (href: string) => pathname === href;

  // Close sidebar on mobile when navigation item is clicked
  const handleNavClick = () => {
    if (window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
  };

  // Close sidebar on escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && sidebarOpen) {
        setSidebarOpen(false);
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [sidebarOpen, setSidebarOpen]);

  // Fetch pending leave requests count for head nurse
  useEffect(() => {
    const fetchPendingRequestsCount = async () => {
      if (userRole === 'head-nurse') {
        try {
          const response = await leaveRequestsApi.getPending();
          if (response.success && response.data) {
            setPendingRequestsCount(response.data.length);
          }
        } catch (error) {
          console.error('Error fetching pending requests count:', error);
        }
      }
    };

    fetchPendingRequestsCount();
  }, [userRole]);

  return (
    <>
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-30 bg-black/50 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={cn(
        'w-64 bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900',
        'lg:flex lg:flex-col lg:min-h-screen',
        'fixed lg:relative inset-y-0 left-0 z-40 transform transition-transform duration-300 ease-in-out',
        sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
        className
      )}>
        
        {/* Logo Section */}
        <div className="flex h-16 items-center justify-center border-b border-slate-700/50">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg">
              <span className="text-lg font-bold text-white">M</span>
            </div>
            <span className="text-xl font-bold text-white">MediAct</span>
          </div>
          
          {/* Close button for mobile */}
          <button
            className="lg:hidden absolute right-4 p-1 rounded-lg hover:bg-slate-700/50 transition-colors"
            onClick={() => setSidebarOpen(false)}
            aria-label="ปิดเมนู"
          >
            <XMarkIcon className="h-5 w-5 text-slate-300" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-2">
          {navItems.map((item, index) => {
            const IconComponent = item.icon;
            const active = isActive(item.href);
            
            return (
              <Link
                key={index}
                href={item.href}
                onClick={handleNavClick}
                className={cn(
                  'group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 relative overflow-hidden',
                  'hover:scale-105 transform',
                  active
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/25' 
                    : 'text-slate-300 hover:bg-slate-700/50 hover:text-white'
                )}
              >
                {/* Active indicator */}
                {active && (
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-white rounded-r-full" />
                )}
                
                {/* Icon */}
                <IconComponent className={cn(
                  'h-5 w-5 transition-colors duration-200',
                  active ? 'text-white' : 'text-slate-400 group-hover:text-white'
                )} />
                
                {/* Text content */}
                <div className="flex-1 min-w-0">
                  <span className="block font-medium">
                    {item.label}
                  </span>
                  <span className={cn(
                    'text-xs block mt-0.5',
                    active ? 'text-white/80' : 'text-slate-400 group-hover:text-slate-300'
                  )}>
                    {item.description}
                  </span>
                </div>
                
                {/* Badge */}
                {item.badge && (
                  <span className="ml-auto rounded-full bg-red-500 px-2 py-1 text-xs text-white font-medium animate-pulse">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
        
        {/* Footer Section */}
        <div className="border-t border-slate-700/50 p-4">
          <div className="rounded-xl bg-slate-800/50 p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-sm">
                <span className="text-sm font-medium text-white">
                  {userName?.charAt(0).toUpperCase()}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">{userName}</p>
                <p className="text-xs text-slate-400">
                  {userRole === 'nurse' ? 'พยาบาล' : 'หัวหน้าพยาบาล'}
                </p>
              </div>
            </div>
          </div>
          
          {/* Version Info */}
          <div className="mt-3 text-center">
            <p className="text-xs text-slate-400">
              MediAct v1.0
            </p>
            <p className="text-xs text-slate-500 mt-1">
              ระบบจัดการเวรพยาบาล
            </p>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;

