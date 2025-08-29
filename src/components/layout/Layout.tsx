import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import { useAuth } from '@/contexts/AuthContext';
import { usePathname } from 'next/navigation';


interface LayoutProps {
  children: React.ReactNode;
  userRole: 'nurse' | 'head-nurse';
  userName: string;
}

const Layout: React.FC<LayoutProps> = ({ children, userRole, userName }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { logout } = useAuth();
  const pathname = usePathname();

  // Handle responsive behavior
  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth < 1024;
      
      // Always open sidebar on desktop
      if (!mobile) {
        setSidebarOpen(true);
      } else {
        setSidebarOpen(false);
      }
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleLogout = () => {
    logout();
  };

  // Get page information based on current route
  const getPageInfo = () => {
    if (pathname.includes('/nurse/dashboard')) {
      return {
        title: 'แดชบอร์ด',
        subtitle: 'ภาพรวมการทำงานประจำวัน',
        mainTitle: 'ยินดีต้อนรับกลับ',
        mainDescription: 'ดูข้อมูลสรุปการทำงานและตารางเวรของคุณ'
      };
    } else if (pathname.includes('/nurse/schedule')) {
      return {
        title: 'ตารางเวร',
        subtitle: 'จัดการตารางเวรส่วนตัว',
        mainTitle: 'ตารางเวรของฉัน',
        mainDescription: 'ดูและจัดการตารางเวรของคุณ'
      };
    } else if (pathname.includes('/nurse/leave-request')) {
      return {
        title: 'ขอลา',
        subtitle: 'ส่งคำขอลาและติดตามสถานะ',
        mainTitle: 'คำขอลา',
        mainDescription: 'ส่งคำขอลาและติดตามสถานะการอนุมัติ'
      };
    } else if (pathname.includes('/head-nurse/dashboard')) {
      return {
        title: 'แดชบอร์ด',
        subtitle: 'ภาพรวมการจัดการระบบ',
        mainTitle: 'แดชบอร์ดหัวหน้าพยาบาล',
        mainDescription: 'จัดการและติดตามการทำงานของทีม'
      };
    } else if (pathname.includes('/head-nurse/shifts')) {
      return {
        title: 'สร้างเวร',
        subtitle: 'ออกแบบและสร้างตารางเวร',
        mainTitle: 'จัดการตารางเวร',
        mainDescription: 'สร้างและแก้ไขตารางเวรของหน่วยงาน'
      };
    } else if (pathname.includes('/head-nurse/assignments')) {
      return {
        title: 'จัดเวร',
        subtitle: 'จัดสรรพยาบาลเข้ากับเวร',
        mainTitle: 'การจัดสรรเวร',
        mainDescription: 'จัดเวรที่ยังไม่ได้กำหนดให้พยาบาล'
      };
    } else if (pathname.includes('/head-nurse/leave-requests')) {
      return {
        title: 'อนุมัติคำขอ',
        subtitle: 'ตรวจสอบและอนุมัติคำขอลา',
        mainTitle: 'คำขอลาที่รอการอนุมัติ',
        mainDescription: 'ตรวจสอบและอนุมัติคำขอลาของพยาบาล'
      };
    }
    
    return {
      title: 'MediAct',
      subtitle: 'ระบบจัดการเวรพยาบาล',
      mainTitle: 'ยินดีต้อนรับ',
      mainDescription: 'ระบบจัดการเวรพยาบาลที่ทันสมัยและใช้งานง่าย'
    };
  };

  const pageInfo = getPageInfo();

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <Sidebar 
        userRole={userRole} 
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        userName={userName}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <Header 
          userName={userName}
          userRole={userRole}
          onLogout={handleLogout}
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          pageTitle={pageInfo.title}
          pageSubtitle={pageInfo.subtitle}
        />

        {/* Page Content */}
        <main className="flex-1">
          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            {/* Page Header */}
            <div className="mb-8">
              <div className="sm:flex sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-3xl font-bold text-gray-900 sm:text-4xl">
                    {pageInfo.mainTitle}
                  </h2>
                  <p className="mt-2 text-gray-600">
                    {pageInfo.mainDescription}
                  </p>
                </div>
                
                {/* Page Actions - Add specific actions based on page */}
                <div className="mt-4 sm:mt-0">
                  {pageInfo.title === 'ขอลา' && (
                    <button className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-200">
                      ส่งคำขอลาใหม่
                    </button>
                  )}
                  {pageInfo.title === 'สร้างเวร' && (
                    <button className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors duration-200">
                      สร้างเวรใหม่
                    </button>
                  )}
                  {pageInfo.title === 'อนุมัติคำขอ' && (
                    <button className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 transition-colors duration-200">
                      ดูทั้งหมด
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="space-y-6">
              {children}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;

