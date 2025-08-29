'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { shiftsApi, shiftAssignmentsApi, leaveRequestsApi, authApi, Shift, LeaveRequest, formatDate, formatTime } from '@/lib/api';
import Layout from '@/components/layout/Layout';
import Card, { CardHeader, CardTitle, CardSubtitle, CardContent, CardFooter } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import { Calendar, Users, CheckCircle, FileText, Plus, Eye, Users as UsersIcon, Calendar as CalendarIcon, CheckCircle as CheckCircleIcon, FileText as FileTextIcon } from '@/components/ui/Icons';
import toast from 'react-hot-toast';
import { MoonIcon, SunIcon, ClockIcon } from '@heroicons/react/24/outline';

// KPI Card Component
const KPICard = ({ 
  title, 
  value, 
  subtitle, 
  trend, 
  trendDirection, 
  icon, 
  color = 'primary',
  onClick 
}: {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: string;
  trendDirection?: 'up' | 'down';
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
      className={`p-6 cursor-pointer transition-all duration-300 hover:shadow-lg hover:-translate-y-1 ${onClick ? 'hover:shadow-lg' : ''}`}
      hover
      onClick={onClick}
    >
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
          <div className="flex items-baseline space-x-2">
            <p className="text-3xl font-bold text-gray-900">{value}</p>
            {trend && (
              <span className={`text-sm font-medium ${
                trendDirection === 'up' ? 'text-emerald-600' : 'text-red-600'
              }`}>
                {trendDirection === 'up' ? '↗' : '↘'} {trend}
              </span>
            )}
          </div>
          {subtitle && (
            <p className="text-sm text-gray-500 mt-1">{subtitle}</p>
          )}
        </div>
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${iconBgClasses[color]}`}>
          {icon}
        </div>
      </div>
    </Card>
  );
};

export default function HeadNurseDashboard() {
  const { user } = useAuth();
  const [totalShifts, setTotalShifts] = useState(0);
  const [totalAssignments, setTotalAssignments] = useState(0);
  const [pendingLeaveRequests, setPendingLeaveRequests] = useState<LeaveRequest[]>([]);
  const [totalNurses, setTotalNurses] = useState(0);
  const [recentShifts, setRecentShifts] = useState<Shift[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setIsLoading(true);
      
      // Load shifts count
      const shiftsResponse = await shiftsApi.getAll();
      if (shiftsResponse.success && shiftsResponse.data) {
        setTotalShifts(shiftsResponse.data.length);
        setRecentShifts(shiftsResponse.data.slice(0, 5));
      }

      // Load assignments count
      const assignmentsResponse = await shiftAssignmentsApi.getAll();
      if (assignmentsResponse.success && assignmentsResponse.data) {
        setTotalAssignments(assignmentsResponse.data.length);
      }

      // Load pending leave requests
      const leaveRequestsResponse = await leaveRequestsApi.getPending();
      if (leaveRequestsResponse.success && leaveRequestsResponse.data) {
        setPendingLeaveRequests(leaveRequestsResponse.data);
      }

      // Load nurses count
      const usersResponse = await authApi.getUsers();
      if (usersResponse.success && usersResponse.data) {
        const nurses = usersResponse.data.filter(u => u.role === 'nurse' && u.is_active);
        setTotalNurses(nurses.length);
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
        return <span className="text-xl">🌅</span>;
        case 'afternoon':
          return <SunIcon className="w-6 h-6 text-primary-600" />
        case 'night':
          return <MoonIcon className="w-6 h-6 text-primary-600" />
        default:
          return <ClockIcon className="w-6 h-6 text-primary-600" />
    }
  };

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

  const getShiftTypeColor = (shiftType: string) => {
    switch (shiftType) {
      case 'morning':
        return 'success';
      case 'afternoon':
        return 'warning';
      case 'night':
        return 'purple';
      default:
        return 'primary';
    }
  };

  const getShiftTypeBgColor = (shiftType: string) => {
    switch (shiftType) {
      case 'morning':
        return 'bg-emerald-100';
      case 'afternoon':
        return 'bg-amber-100';
      case 'night':
        return 'bg-purple-100';
      default:
        return 'bg-primary-100';
    }
  };

  if (isLoading) {
    return (
      <Layout userRole="head-nurse" userName={user?.name || ''}>
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
          <div className="max-w-7xl mx-auto">
            <div className="animate-pulse space-y-6">
              <div className="h-8 bg-gray-200 rounded w-1/4"></div>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-32 bg-gray-200 rounded-xl"></div>
                ))}
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="h-96 bg-gray-200 rounded-xl"></div>
                <div className="h-96 bg-gray-200 rounded-xl"></div>
              </div>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout userRole="head-nurse" userName={user?.name || ''}>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Header */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
            
            <div className="mt-4 lg:mt-0 flex space-x-3">
              <Button
                onClick={() => window.location.href = '/head-nurse/shifts'}
                variant="primary"
                size="lg"
                icon={<Plus className="w-5 h-5" />}
              >
                สร้างเวรใหม่
              </Button>
              <Button
                onClick={() => window.location.href = '/head-nurse/assignments'}
                variant="outline"
                size="lg"
                icon={<Users className="w-5 h-5" />}
              >
                จัดเวร
              </Button>
            </div>
          </div>

          {/* KPI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <KPICard
              title="พยาบาลที่ปฏิบัติงาน"
              value={totalNurses}
              subtitle="คน"
              trend="+5%"
              trendDirection="up"
              icon={<UsersIcon className="w-6 h-6 text-emerald-600" />}
              color="emerald"
              onClick={() => window.location.href = '/head-nurse/assignments'}
            />
            <KPICard
              title="เวรทั้งหมด"
              value={totalShifts}
              subtitle="เวร"
              trend="+12%"
              trendDirection="up"
              icon={<CalendarIcon className="w-6 h-6 text-primary-600" />}
              color="primary"
              onClick={() => window.location.href = '/head-nurse/shifts'}
            />
            <KPICard
              title="การจัดเวร"
              value={totalAssignments}
              subtitle="รายการ"
              trend="+8%"
              trendDirection="up"
              icon={<CheckCircleIcon className="w-6 h-6 text-emerald-600" />}
              color="emerald"
              onClick={() => window.location.href = '/head-nurse/assignments'}
            />
            <KPICard
              title="คำขอลาที่รอ"
              value={pendingLeaveRequests.length}
              subtitle="คำขอ"
              trend="-3%"
              trendDirection="down"
              icon={<FileTextIcon className="w-6 h-6 text-amber-600" />}
              color="amber"
              onClick={() => window.location.href = '/head-nurse/leave-requests'}
            />
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Recent Shifts */}
            <div className="lg:col-span-2">
              <Card className="h-full" hover>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Calendar className="w-6 h-6 text-primary-600" />
                      <div>
                        <CardTitle level={3}>เวรล่าสุด</CardTitle>
                        <CardSubtitle>เวรที่สร้างล่าสุด 5 รายการ</CardSubtitle>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => window.location.href = '/head-nurse/shifts'}
                    >
                      ดูทั้งหมด
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {recentShifts.length > 0 ? (
                      recentShifts.map((shift) => (
                        <div
                          key={shift.id}
                          className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200"
                        >
                          <div className="flex items-center space-x-4">
                            <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${getShiftTypeBgColor(shift.shift_type)}`}>
                              {getShiftTypeIcon(shift.shift_type)}
                            </div>
                            <div>
                              <p className="font-medium text-gray-900">
                                {getShiftTypeText(shift.shift_type)} - {shift.department}
                              </p>
                              <p className="text-sm text-gray-600">
                                {formatDate(shift.date)} • {formatTime(shift.start_time)} - {formatTime(shift.end_time)}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Badge variant={getShiftTypeColor(shift.shift_type)}>
                              {shift.shift_type}
                            </Badge>
                            <Button
                              variant="ghost"
                              size="sm"
                              icon={<Eye className="w-4 h-4" />}
                              onClick={() => window.location.href = `/head-nurse/shifts/${shift.id}`}
                            >
                              ดู
                            </Button>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-8 text-gray-500">
                        <Calendar className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                        <p>ยังไม่มีเวร</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Pending Leave Requests */}
            <div>
              <Card className="h-full" hover>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <FileText className="w-6 h-6 text-amber-600" />
                      <div>
                        <CardTitle level={3}>คำขอลาที่รอ</CardTitle>
                        <CardSubtitle>รอการอนุมัติ</CardSubtitle>
                      </div>
                    </div>
                    <Badge variant="warning" size="sm">
                      {pendingLeaveRequests.length}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {pendingLeaveRequests.length > 0 ? (
                      pendingLeaveRequests.slice(0, 5).map((request) => (
                        <div
                          key={request.id}
                          className="p-3 bg-amber-50 rounded-lg border border-amber-200 hover:bg-amber-100 transition-colors duration-200 cursor-pointer"
                          onClick={() => window.location.href = `/head-nurse/leave-requests/${request.id}`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <p className="font-medium text-amber-900 text-sm">
                              {request.requested_by_name || 'ไม่ระบุชื่อ'}
                            </p>
                            <Badge variant="warning" size="sm">
                              รออนุมัติ
                            </Badge>
                          </div>
                          <p className="text-xs text-amber-700 mb-1">
                            {request.date ? formatDate(request.date) : 'ไม่ระบุวันที่'}
                          </p>
                          <p className="text-xs text-amber-600 line-clamp-2">
                            {request.reason || 'ไม่มีเหตุผล'}
                          </p>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-8 text-gray-500">
                        <CheckCircle className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                        <p>ไม่มีคำขอลาที่รอ</p>
                      </div>
                    )}
                  </div>
                </CardContent>
                {pendingLeaveRequests.length > 5 && (
                  <CardFooter>
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full"
                      onClick={() => window.location.href = '/head-nurse/leave-requests'}
                    >
                      ดูคำขอลาทั้งหมด
                    </Button>
                  </CardFooter>
                )}
              </Card>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

