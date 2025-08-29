import React, { useState, useEffect } from 'react';
import { 
  BellIcon, 
  ChevronDownIcon, 
  UserIcon, 
  Cog6ToothIcon as CogIcon,
  ArrowRightOnRectangleIcon
} from '@heroicons/react/24/outline';

interface HeaderProps {
  userName: string;
  userRole: 'nurse' | 'head-nurse';
  onLogout: () => void;
  sidebarOpen?: boolean;
  setSidebarOpen?: (open: boolean) => void;
  pageTitle?: string;
  pageSubtitle?: string;
}

const Header: React.FC<HeaderProps> = ({ 
  userName, 
  userRole, 
  onLogout, 
  sidebarOpen, 
  setSidebarOpen,
  pageTitle = 'MediAct',
  pageSubtitle = 'ระบบจัดการเวรพยาบาล'
}) => {
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notificationCount] = useState(3);

  // Close user menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuOpen && !(event.target as Element).closest('.user-menu')) {
        setUserMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [userMenuOpen]);

  // Close user menu on escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && userMenuOpen) {
        setUserMenuOpen(false);
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [userMenuOpen]);

  const toggleUserMenu = () => setUserMenuOpen(!userMenuOpen);

  const getUserRoleText = (role: string) => {
    switch (role) {
      case 'nurse':
        return 'พยาบาล';
      case 'head-nurse':
        return 'หัวหน้าพยาบาล';
      default:
        return role;
    }
  };

  const getUserRoleColor = (role: string) => {
    switch (role) {
      case 'nurse':
        return 'from-emerald-500 to-emerald-600';
      case 'head-nurse':
        return 'from-blue-500 to-indigo-600';
      default:
        return 'from-gray-500 to-gray-600';
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-white/80 backdrop-blur-xl shadow-lg">
      <div className="flex h-16 items-center justify-between px-4 sm:px-6">
        {/* Left: Mobile menu + Page title */}
        <div className="flex items-center gap-4">
          {/* Mobile Menu Button */}
          {setSidebarOpen && (
            <button 
              className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition-all duration-200 hover:scale-105"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label="เปิด/ปิดเมนู"
              aria-expanded={sidebarOpen}
            >
              <svg className="h-5 w-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          )}
          
          {/* Page Title with breadcrumb style */}
          <div className="hidden sm:block">
            <h1 className="text-xl font-semibold text-gray-900">
              {pageTitle}
            </h1>
            <p className="text-sm text-gray-500">
              {pageSubtitle}
            </p>
          </div>
        </div>

        {/* Right: Notifications + User menu */}
        <div className="flex items-center gap-3 sm:gap-4">
          {/* Notifications */}
          <div className="relative">
            <button 
              className="relative p-2 rounded-full hover:bg-gray-100 transition-all duration-200 hover:scale-105 group"
              aria-label="การแจ้งเตือน"
            >
              <BellIcon className="h-5 w-5 text-gray-600 group-hover:text-gray-900" />
              {notificationCount > 0 && (
                <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-red-500 flex items-center justify-center animate-pulse">
                  <span className="text-xs font-medium text-white">
                    {notificationCount > 99 ? '99+' : notificationCount}
                  </span>
                </span>
              )}
            </button>
          </div>

          {/* User Menu */}
          <div className="relative user-menu">
            <button 
              className="flex items-center gap-3 rounded-full bg-gray-50 p-1 pr-3 hover:bg-gray-100 transition-all duration-200 hover:scale-105 group"
              onClick={toggleUserMenu}
              aria-label="เมนูผู้ใช้"
              aria-expanded={userMenuOpen}
            >
              <div className={`h-8 w-8 rounded-full bg-gradient-to-br ${getUserRoleColor(userRole)} flex items-center justify-center shadow-sm`}>
                <span className="text-sm font-medium text-white">
                  {userName?.charAt(0).toUpperCase()}
                </span>
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-sm font-medium text-gray-900">{userName}</p>
                <p className="text-xs text-gray-500">{getUserRoleText(userRole)}</p>
              </div>
              <ChevronDownIcon className={`h-4 w-4 text-gray-400 transition-transform duration-200 ${userMenuOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* User Dropdown Menu */}
            {userMenuOpen && (
              <div className="absolute right-0 mt-2 w-56 rounded-xl bg-white shadow-xl ring-1 ring-black/5 border border-gray-100 animate-slide-in-from-top duration-200">
                <div className="p-1">
                  <div className="px-4 py-3 border-b border-gray-100">
                    <p className="text-sm font-medium text-gray-900">{userName}</p>
                    <p className="text-xs text-gray-500">{getUserRoleText(userRole)}</p>
                  </div>
                  
                  <a 
                    href="#" 
                    className="flex items-center gap-3 rounded-lg px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors duration-150"
                  >
                    <UserIcon className="h-4 w-4" />
                    โปรไฟล์
                  </a>
                  <a 
                    href="#" 
                    className="flex items-center gap-3 rounded-lg px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors duration-150"
                  >
                    <CogIcon className="h-4 w-4" />
                    ตั้งค่า
                  </a>
                  <hr className="my-1 border-gray-100" />
                  <button 
                    onClick={onLogout}
                    className="flex w-full items-center gap-3 rounded-lg px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors duration-150"
                  >
                    <ArrowRightOnRectangleIcon className="h-4 w-4" />
                    ออกจากระบบ
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;

