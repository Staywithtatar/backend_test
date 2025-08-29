'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { myScheduleApi, ShiftAssignment, formatDate, formatTime } from '@/lib/api';
import Layout from '@/components/layout/Layout';
import Card, { CardHeader, CardTitle, CardSubtitle, CardContent } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import { MapPin, TrendingUp } from '@/components/ui/Icons';
import { 
  CalendarIcon, 
  ClockIcon, 
  CheckCircleIcon, 
  ExclamationTriangleIcon, 
  PlusIcon, 
  UserGroupIcon
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

// KPI Card Component
const KPICard = ({ 
  title, 
  value, 
  subtitle, 
  icon, 
  color = 'primary',
  onClick 
}: {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
  color?: 'primary' | 'emerald' | 'amber' | 'red' | 'purple';
  onClick?: () => void;
}) => {
  const iconBgClasses = {
    primary: 'bg-primary-100',
    emerald: 'bg-emerald-100',
    amber: 'bg-amber-100',
    red: 'bg-red-100',
    purple: 'bg-purple-100'
  };

  return (
    <Card 
      className={`p-4 sm:p-6 cursor-pointer transition-all duration-300 hover:shadow-lg hover:-translate-y-1 ${onClick ? 'hover:shadow-lg' : ''}`}
      hover
      onClick={onClick}
    >
      <div className="flex items-center justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-xs sm:text-sm font-medium text-gray-600 mb-1">{title}</p>
          <div className="flex items-baseline space-x-2">
            <p className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900">{value}</p>
          </div>
          {subtitle && (
            <p className="text-xs sm:text-sm text-gray-500 mt-1">{subtitle}</p>
          )}
        </div>
        <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center ${iconBgClasses[color]} ml-3`}>
          <span className="text-lg sm:text-xl md:text-2xl">{icon}</span>
        </div>
      </div>
    </Card>
  );
};

export default function NurseDashboard() {
  const { user } = useAuth();
  const [todayShifts, setTodayShifts] = useState<ShiftAssignment[]>([]);
  const [upcomingShifts, setUpcomingShifts] = useState<ShiftAssignment[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setIsLoading(true);
      
      // Load today's shifts
      const todayResponse = await myScheduleApi.getToday();
      if (todayResponse.success && todayResponse.data) {
        setTodayShifts(todayResponse.data.shifts);
      }

      // Load upcoming shifts
      const upcomingResponse = await myScheduleApi.getUpcoming(5);
      if (upcomingResponse.success && upcomingResponse.data) {
        setUpcomingShifts(upcomingResponse.data);
      }
    } catch {
      toast.error('เกิดข้อผิดพลาดในการโหลดข้อมูล');
    } finally {
      setIsLoading(false);
    }
  };

  const getShiftTypeIcon = (shiftType: string) => {
    switch (shiftType) {
      case 'morning':
        return <SunIcon className="w-5 h-5 text-amber-500" />;
      case 'afternoon':
        return <ClockIcon className="w-5 h-5 text-orange-500" />;
      case 'night':
        return <MoonIcon className="w-5 h-5 text-indigo-500" />;
      default:
        return <ClockIcon className="w-5 h-5 text-gray-500" />;
    }
  };

  const getShiftTypeColor = (shiftType: string) => {
    switch (shiftType) {
      case 'morning':
        return 'emerald';
      case 'afternoon':
        return 'amber';
      case 'night':
        return 'purple';
      default:
        return 'primary';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'assigned':
        return <CheckCircleIcon className="w-4 h-4" />;
      case 'completed':
        return <CheckCircleIcon className="w-4 h-4" />;
      case 'on_leave':
        return <ExclamationTriangleIcon className="w-4 h-4" />;
      default:
        return <ClockIcon className="w-4 h-4" />;
    }
  };



  if (isLoading) {
    return (
      <Layout userRole="nurse" userName={user?.name || ''}>
        <div className="space-y-4 sm:space-y-6">
          <div className="animate-pulse">
            <div className="h-6 sm:h-8 bg-gray-200 rounded w-1/4 mb-4 sm:mb-6"></div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-24 sm:h-32 bg-gray-200 rounded-xl"></div>
              ))}
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout userRole="nurse" userName={user?.name || ''}>
      <div className="space-y-4 sm:space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">แดชบอร์ดพยาบาล</h1>
            <p className="text-base sm:text-lg text-gray-600">สวัสดี {user?.name}</p>
          </div>
          <div className="mt-4 lg:mt-0 flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-3">
            <Button
              onClick={() => window.location.href = '/nurse/schedule'}
              variant="primary"
              size="sm"
              className="sm:size-md"
              icon={<CalendarIcon className="w-4 h-4 sm:w-5 sm:h-5" />}
            >
              ดูตารางเวร
            </Button>
            <Button
              onClick={() => window.location.href = '/nurse/leave-request'}
              variant="outline"
              size="sm"
              className="sm:size-md"
              icon={<PlusIcon className="w-4 h-4 sm:w-5 sm:h-5" />}
            >
              ขออนุมัติลา
            </Button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          <KPICard
            title="เวรวันนี้"
            value={todayShifts.length}
            subtitle="เวร"
            icon={<CalendarIcon className="w-5 h-5" />}
            color="primary"
            onClick={() => window.location.href = '/nurse/schedule'}
          />
          <KPICard
            title="เวรที่กำลังจะมาถึง"
            value={upcomingShifts.length}
            subtitle="เวร"
            icon={<ClockIcon className="w-5 h-5" />}
            color="emerald"
            onClick={() => window.location.href = '/nurse/schedule'}
          />
          <KPICard
            title="สถานะ"
            value="พยาบาล"
            subtitle="พร้อมปฏิบัติงาน"
            icon={<UserGroupIcon className="w-5 h-5" />}
            color="purple"
          />
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          {/* Today's Shifts */}
          <Card className="h-full" hover>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2 sm:space-x-3">
                  <CalendarIcon className="w-5 h-5 sm:w-6 sm:h-6 text-primary-600" />
                  <div>
                    <CardTitle level={3}>เวรวันนี้</CardTitle>
                    <CardSubtitle>เวรที่ต้องปฏิบัติงานในวันนี้</CardSubtitle>
                  </div>
                </div>
                <Badge variant="primary" size="sm">
                  {todayShifts.length}
                </Badge>
              </div>
            </CardHeader>
            
            <CardContent>
              {todayShifts.length === 0 ? (
                <div className="text-center py-6 sm:py-8 text-gray-500">
                  <CalendarIcon className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-3 text-gray-300" />
                  <p className="text-base sm:text-lg font-medium">ไม่มีเวรวันนี้</p>
                  <p className="text-sm">คุณสามารถพักผ่อนได้เลย</p>
                </div>
              ) : (
                <div className="space-y-3 sm:space-y-4">
                  {todayShifts.map((assignment) => (
                    <div
                      key={assignment.id}
                      className="p-3 sm:p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center space-x-2 sm:space-x-3">
                          <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-lg flex items-center justify-center ${
                            getShiftTypeColor(assignment.shift?.shift_type || '') === 'emerald' ? 'bg-emerald-100' :
                            getShiftTypeColor(assignment.shift?.shift_type || '') === 'amber' ? 'bg-amber-100' :
                            getShiftTypeColor(assignment.shift?.shift_type || '') === 'purple' ? 'bg-purple-100' :
                            'bg-primary-100'
                          }`}>
                          {getShiftTypeIcon(assignment.shift?.shift_type || '')}
                          </div>
                          <div>
                            <h3 className="font-medium text-gray-900 text-sm sm:text-base">
                              {getShiftTypeText(assignment.shift?.shift_type || '')}
                            </h3>
                            <p className="text-xs sm:text-sm text-gray-600">
                              {assignment.department || assignment.shift?.department}
                            </p>
                          </div>
                        </div>
                        <Badge variant={getShiftTypeColor(assignment.shift?.shift_type || '') as 'primary' | 'success' | 'warning' | 'purple'}>
                          {getStatusIcon(assignment.status)}
                          <span className="ml-1 text-xs sm:text-sm">
                            {assignment.status === 'assigned' && 'ได้รับมอบหมาย'}
                            {assignment.status === 'completed' && 'เสร็จสิ้น'}
                            {assignment.status === 'on_leave' && 'ลา'}
                          </span>
                        </Badge>
                      </div>
                      
                      <div className="space-y-2 text-xs sm:text-sm text-gray-600">
                        <div className="flex items-center">
                          <ClockIcon className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
                          {formatTime(assignment.start_time || assignment.shift?.start_time || '')} - {formatTime(assignment.end_time || assignment.shift?.end_time || '')}
                        </div>
                        <div className="flex items-center">
                          <MapPin className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
                          {assignment.department || assignment.shift?.department}
                        </div>
                      </div>

                      {assignment.notes && (
                        <div className="mt-3 p-2 bg-white rounded text-xs sm:text-sm text-gray-600 border border-gray-200">
                          <strong>หมายเหตุ:</strong> {assignment.notes}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Upcoming Shifts */}
          <Card className="h-full" hover>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2 sm:space-x-3">
                  <TrendingUp className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-600" />
                  <div>
                    <CardTitle level={3}>เวรที่กำลังจะมาถึง</CardTitle>
                    <CardSubtitle>เวรในอนาคต 5 รายการถัดไป</CardSubtitle>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => window.location.href = '/nurse/schedule'}
                >
                  ดูทั้งหมด
                </Button>
              </div>
            </CardHeader>
            
            <CardContent>
              {upcomingShifts.length === 0 ? (
                <div className="text-center py-6 sm:py-8 text-gray-500">
                  <TrendingUp className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-3 text-gray-300" />
                  <p className="text-base sm:text-lg font-medium">ไม่มีเวรที่กำลังจะมาถึง</p>
                  <p className="text-sm">ตรวจสอบอีกครั้งในภายหลัง</p>
                </div>
              ) : (
                <div className="space-y-2 sm:space-y-3">
                  {upcomingShifts.map((assignment) => (
                    <div
                      key={assignment.id}
                      className="p-2 sm:p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200 cursor-pointer"
                      onClick={() => window.location.href = '/nurse/schedule'}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2 sm:space-x-4">
                          <div className="text-center">
                            <div className="text-xs sm:text-sm font-medium text-gray-900">
                              {formatDate(assignment.date || assignment.shift?.date || '').split(' ')[0]}
                            </div>
                            <div className="text-xs text-gray-500">
                              {formatDate(assignment.date || assignment.shift?.date || '').split(' ').slice(1).join(' ')}
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-2">
                            <span className="text-base sm:text-lg">
                              {getShiftTypeIcon(assignment.shift?.shift_type || '')}
                            </span>
                            <div>
                              <div className="font-medium text-gray-900 text-sm sm:text-base">
                                {getShiftTypeText(assignment.shift?.shift_type || '')}
                              </div>
                              <div className="text-xs sm:text-sm text-gray-500">
                                {formatTime(assignment.start_time || assignment.shift?.start_time || '')} - {formatTime(assignment.end_time || assignment.shift?.end_time || '')}
                              </div>
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <Badge variant={getShiftTypeColor(assignment.shift?.shift_type || '') as 'primary' | 'success' | 'warning' | 'purple'}>
                            {getStatusIcon(assignment.status)}
                            <span className="ml-1 text-xs">
                              {assignment.status === 'assigned' && 'ได้รับมอบหมาย'}
                              {assignment.status === 'completed' && 'เสร็จสิ้น'}
                              {assignment.status === 'on_leave' && 'ลา'}
                            </span>
                          </Badge>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}

// Helper function for shift type text
const getShiftTypeText = (shiftType: string) => {
  switch (shiftType) {
    case 'morning':
      return 'เวรเช้า';
    case 'afternoon':
      return 'เวรบ่าย';
    case 'night':
      return 'เวรดึก';
    default:
      return shiftType;
  }
};

// Import icons for shift types
const SunIcon = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
  </svg>
);

const MoonIcon = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
  </svg>
);

