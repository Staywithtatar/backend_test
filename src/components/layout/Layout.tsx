import React, { useState } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import { useAuth } from '@/contexts/AuthContext';

interface LayoutProps {
  children: React.ReactNode;
  userRole: 'nurse' | 'head-nurse';
  userName: string;
}

const Layout: React.FC<LayoutProps> = ({ children, userRole, userName }) => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
  };

  const toggleSidebar = () => {
    setSidebarCollapsed(!sidebarCollapsed);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Top Navigation Bar */}
      <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-40">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="lg:hidden">
                <button
                  onClick={toggleSidebar}
                  className="p-2 bg-white border border-gray-200 rounded-lg shadow-sm hover:bg-gray-50 transition-colors duration-200"
                >
                  <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                </button>
              </div>
              
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-gradient-to-br from-primary-600 to-primary-700 rounded-lg flex items-center justify-center">
                  <span className="text-white text-sm font-bold">M</span>
                </div>
                <h1 className="text-xl font-semibold text-gray-900 hidden sm:block">
                  MediAct
                </h1>
              </div>
            </div>
            
            <Header 
              userName={userName} 
              userRole={userRole} 
              onLogout={handleLogout}
            />
          </div>
        </div>
      </header>
      
      {/* Main Content Area */}
      <div className="flex">
        {/* Sidebar */}
        <Sidebar 
          userRole={userRole} 
          isCollapsed={sidebarCollapsed}
          className={sidebarCollapsed ? 'lg:w-16' : 'lg:w-64'}
        />
        
        {/* Main Content */}
        <main className="flex-1 p-6 transition-all duration-300">
          <div className="max-w-7xl mx-auto space-y-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;

