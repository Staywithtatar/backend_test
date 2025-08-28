import React, { useState } from 'react';
import { User, LogOut, Settings, Bell, ChevronDown } from '@/components/ui/Icons';
import { cn } from '@/lib/utils';

interface HeaderProps {
  userName: string;
  userRole: 'nurse' | 'head-nurse';
  onLogout: () => void;
}

const Header: React.FC<HeaderProps> = ({ userName, userRole, onLogout }) => {
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  const toggleUserMenu = () => setIsUserMenuOpen(!isUserMenuOpen);
  const toggleNotifications = () => setIsNotificationsOpen(!isNotificationsOpen);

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
        return 'bg-emerald-100 text-emerald-800';
      case 'head-nurse':
        return 'bg-primary-100 text-primary-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="flex items-center space-x-4">
      {/* Notifications */}
      <div className="relative">
        <button
          onClick={toggleNotifications}
          className="relative p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors duration-200"
        >
          <Bell className="w-5 h-5" />
          {/* Notification badge */}
          <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-white" />
        </button>

        {/* Notifications dropdown */}
        {isNotificationsOpen && (
          <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-lg border border-gray-200 py-2 z-50">
            <div className="px-4 py-3 border-b border-gray-200">
              <h3 className="text-sm font-semibold text-gray-900">การแจ้งเตือน</h3>
            </div>
            <div className="max-h-64 overflow-y-auto">
              <div className="px-4 py-3 hover:bg-gray-50 cursor-pointer">
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-primary-500 rounded-full mt-2" />
                  <div className="flex-1">
                    <p className="text-sm text-gray-900">มีการเปลี่ยนแปลงตารางเวร</p>
                    <p className="text-xs text-gray-500 mt-1">2 นาทีที่แล้ว</p>
                  </div>
                </div>
              </div>
              <div className="px-4 py-3 hover:bg-gray-50 cursor-pointer">
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-emerald-500 rounded-full mt-2" />
                  <div className="flex-1">
                    <p className="text-sm text-gray-900">คำขอลาถูกอนุมัติ</p>
                    <p className="text-xs text-gray-500 mt-1">1 ชั่วโมงที่แล้ว</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="px-4 py-2 border-t border-gray-200">
              <button className="text-sm text-primary-600 hover:text-primary-700 font-medium">
                ดูการแจ้งเตือนทั้งหมด
              </button>
            </div>
          </div>
        )}
      </div>

      {/* User Menu */}
      <div className="relative">
        <button
          onClick={toggleUserMenu}
          className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200"
        >
          {/* User Avatar */}
          <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-primary-600 rounded-full flex items-center justify-center">
            <span className="text-white text-sm font-semibold">
              {userName.charAt(0).toUpperCase()}
            </span>
          </div>
          
          {/* User Info */}
          <div className="hidden md:block text-left">
            <p className="text-sm font-medium text-gray-900">{userName}</p>
            <p className="text-xs text-gray-500">{getUserRoleText(userRole)}</p>
          </div>
          
          <ChevronDown className={cn(
            "w-4 h-4 text-gray-400 transition-transform duration-200",
            isUserMenuOpen && "rotate-180"
          )} />
        </button>

        {/* User Menu Dropdown */}
        {isUserMenuOpen && (
          <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-gray-200 py-2 z-50">
            {/* User Info Header */}
            <div className="px-4 py-3 border-b border-gray-200">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-600 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-semibold">
                    {userName.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">{userName}</p>
                  <span className={cn(
                    "inline-flex items-center px-2 py-1 rounded-full text-xs font-medium",
                    getUserRoleColor(userRole)
                  )}>
                    {getUserRoleText(userRole)}
                  </span>
                </div>
              </div>
            </div>

            {/* Menu Items */}
            <div className="py-1">
              <button className="w-full flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors duration-200">
                <User className="w-4 h-4 mr-3 text-gray-400" />
                โปรไฟล์
              </button>
              <button className="w-full flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors duration-200">
                <Settings className="w-4 h-4 mr-3 text-gray-400" />
                การตั้งค่า
              </button>
            </div>

            {/* Logout */}
            <div className="border-t border-gray-200 pt-1">
              <button
                onClick={onLogout}
                className="w-full flex items-center px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors duration-200"
              >
                <LogOut className="w-4 h-4 mr-3" />
                ออกจากระบบ
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Close dropdowns when clicking outside */}
      {(isUserMenuOpen || isNotificationsOpen) && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => {
            setIsUserMenuOpen(false);
            setIsNotificationsOpen(false);
          }}
        />
      )}
    </div>
  );
};

export default Header;

