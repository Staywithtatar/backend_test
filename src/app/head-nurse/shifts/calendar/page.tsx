'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Layout from '@/components/layout/Layout';
import Card, { CardHeader, CardTitle, CardSubtitle, CardContent } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import { shiftsApi, Shift, ShiftAssignment } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import toast from 'react-hot-toast';
import { ChevronLeft, ChevronRight, Users, Calendar, Plus } from '@/components/ui/Icons';
import { MoonIcon } from '@heroicons/react/24/outline';

const HeadNurseShiftsCalendar = () => {
  const { user } = useAuth();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [calendarDays, setCalendarDays] = useState<Array<{
    date: Date;
    isCurrentMonth: boolean;
    shifts: Array<{
      shift: Shift;
      assignments: ShiftAssignment[];
    }>;
  }>>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [departmentFilter, setDepartmentFilter] = useState<string>('all');

  const loadShifts = useCallback(async () => {
    try {
      setIsLoading(true);
      const startDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1).toISOString().split('T')[0];
      const endDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0).toISOString().split('T')[0];
      
      console.log('📅 Loading shifts for:', { startDate, endDate, departmentFilter });
      
      // Get all shifts with assignments for the month
      const response = await shiftsApi.getCalendar({
        start_date: startDate,
        end_date: endDate,
        department: departmentFilter === 'all' ? undefined : departmentFilter
      });

      console.log('📅 Shifts API response:', response);

      if (response.success && response.data) {
        console.log('📅 Loaded shifts:', response.data);
        // Update calendar days with shifts and assignments
        setCalendarDays(prev => prev.map(day => {
          const dayDateStr = day.date.toISOString().split('T')[0];
          const dayShifts = response.data!.filter(item => 
            item.shift.date === dayDateStr
          );
          
          console.log(`📅 Day ${dayDateStr}: found ${dayShifts.length} shifts:`, dayShifts);
          
          return {
            ...day,
            shifts: dayShifts
          };
        }));
      } else {
        console.error('📅 Shifts API error:', response.message);
        toast.error(response.message || 'เกิดข้อผิดพลาดในการโหลดข้อมูลเวร');
      }
    } catch (error) {
      console.error('📅 Error loading shifts:', error);
      toast.error('เกิดข้อผิดพลาดในการโหลดข้อมูลเวร');
    } finally {
      setIsLoading(false);
    }
  }, [currentMonth, departmentFilter]);

  const generateCalendarDays = useCallback(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    
    // Get first day of month and last day of month
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    
    // Get first day of week (Sunday = 0)
    const firstDayOfWeek = firstDay.getDay();
    
    // Get last day of week
    const lastDayOfWeek = lastDay.getDay();
    
    const days: Array<{
      date: Date;
      isCurrentMonth: boolean;
      shifts: Array<{
        shift: Shift;
        assignments: ShiftAssignment[];
      }>;
    }> = [];
    
    // Add days from previous month to fill first week
    for (let i = firstDayOfWeek - 1; i >= 0; i--) {
      const date = new Date(year, month, -i);
      days.push({
        date,
        isCurrentMonth: false,
        shifts: []
      });
    }
    
    // Add days of current month
    for (let i = 1; i <= lastDay.getDate(); i++) {
      const date = new Date(year, month, i);
      days.push({
        date,
        isCurrentMonth: true,
        shifts: []
      });
    }
    
    // Add days from next month to fill last week
    for (let i = 1; i <= 6 - lastDayOfWeek; i++) {
      const date = new Date(year, month + 1, i);
      days.push({
        date,
        isCurrentMonth: false,
        shifts: []
      });
    }
    
    setCalendarDays(days);
  }, [currentMonth]);

  useEffect(() => {
    loadShifts();
  }, [loadShifts]);

  useEffect(() => {
    generateCalendarDays();
  }, [generateCalendarDays]);

  const goToPreviousMonth = () => {
    setCurrentMonth(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };

  const goToNextMonth = () => {
    setCurrentMonth(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };

  const goToCurrentMonth = () => {
    setCurrentMonth(new Date());
  };

  const getShiftTypeIcon = (shiftType: string) => {
    switch (shiftType) {
      case 'morning':
        return <span className="text-lg">🌅</span>;
      case 'afternoon':
        return <span className="text-lg">☀️</span>;
      case 'night':
        return  <MoonIcon className="w-6 h-6 text-primary-600" />
      default:
        return <span className="text-lg">⏰</span>;
    }
  };

  const getShiftTypeText = (shiftType: string) => {
    switch (shiftType) {
      case 'morning':
        return 'เช้า';
      case 'afternoon':
        return 'บ่าย';
      case 'night':
        return 'ดึก';
      default:
        return shiftType;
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
        return 'gray';
    }
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const getDepartments = () => [
    'all',
    'หอผู้ป่วยใน',
    'หอผู้ป่วยนอก',
    'ห้องฉุกเฉิน',
    'ห้องผ่าตัด',
    'ห้องคลอด'
  ];

  if (isLoading) {
    return (
      <Layout userRole="head-nurse" userName={user?.name || ''}>
        <div className="space-y-6">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
            <div className="h-96 bg-gray-200 rounded"></div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout userRole="head-nurse" userName={user?.name || ''}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">ปฏิทินเวรทั้งหมด</h1>
            <p className="text-lg text-gray-600">ดูปฏิทินเวรของพยาบาลทุกคนในแผนกต่างๆ</p>
          </div>
          <div className="mt-4 lg:mt-0">
            <Button
              onClick={() => window.location.href = '/head-nurse/shifts'}
              variant="primary"
              size="lg"
              icon={<Plus className="w-5 h-5" />}
            >
              สร้างเวรใหม่
            </Button>
          </div>
        </div>

        {/* Calendar Controls */}
        <Card className="p-6" hover>
          <div className="flex flex-wrap gap-4 items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button
                onClick={goToPreviousMonth}
                variant="outline"
                size="sm"
                icon={<ChevronLeft className="w-4 h-4" />}
              >
                เดือนก่อน
              </Button>
              
              <h2 className="text-xl font-semibold text-gray-900">
                {currentMonth.toLocaleDateString('th-TH', { 
                  year: 'numeric', 
                  month: 'long' 
                })}
              </h2>
              
              <Button
                onClick={goToNextMonth}
                variant="outline"
                size="sm"
                icon={<ChevronRight className="w-4 h-4" />}
                iconPosition="right"
              >
                เดือนถัดไป
              </Button>
              
              <Button
                onClick={goToCurrentMonth}
                variant="secondary"
                size="sm"
              >
                เดือนปัจจุบัน
              </Button>
            </div>

            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Users className="w-5 h-5 text-gray-500" />
                <span className="text-sm font-medium text-gray-700">แผนก:</span>
              </div>
              
              <select
                value={departmentFilter}
                onChange={(e) => setDepartmentFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors duration-200"
              >
                {getDepartments().map((dept) => (
                  <option key={dept} value={dept}>
                    {dept === 'all' ? 'ทุกแผนก' : dept}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </Card>

        {/* Calendar */}
        <Card className="overflow-hidden" hover>
          <CardHeader className="bg-gradient-to-r from-primary-600 to-primary-700 text-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Calendar className="w-6 h-6" />
                <div>
                  <CardTitle level={3} className="text-white">ปฏิทินจัดเวร</CardTitle>
                  <CardSubtitle className="text-primary-100">
                    {currentMonth.toLocaleDateString('th-TH', { 
                      year: 'numeric', 
                      month: 'long' 
                    })}
                  </CardSubtitle>
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold">
                  {calendarDays.filter(day => day.isCurrentMonth).length}
                </div>
                <div className="text-sm text-primary-100">วันในเดือนนี้</div>
              </div>
            </div>
          </CardHeader>
          
          <CardContent className="p-6">
            {/* Calendar Header */}
            <div className="grid grid-cols-7 gap-1 mb-4">
              {['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'].map((day) => (
                <div key={day} className="text-center py-3 text-sm font-semibold text-gray-700 bg-gray-50 rounded-lg">
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7 gap-1">
              {calendarDays.map((day, index) => (
                <div
                  key={index}
                  className={`min-h-[160px] p-3 border border-gray-200 transition-all duration-200 ${
                    day.isCurrentMonth ? 'bg-white' : 'bg-gray-50'
                  } ${isToday(day.date) ? 'ring-2 ring-primary-500 bg-primary-50' : ''} hover:shadow-md`}
                >
                  {/* Date Number */}
                  <div className={`text-sm font-semibold mb-2 ${
                    day.isCurrentMonth 
                      ? isToday(day.date) 
                        ? 'text-primary-700' 
                        : 'text-gray-900'
                      : 'text-gray-400'
                  }`}>
                    {day.date.getDate()}
                  </div>

                  {/* Shifts with Assignments */}
                  <div className="space-y-2">
                    {day.shifts.map((item, shiftIndex) => (
                      <div
                        key={shiftIndex}
                        className="text-xs border border-gray-200 rounded-lg p-2 bg-gradient-to-r from-gray-50 to-white hover:shadow-sm transition-all duration-200"
                        title={`${item.shift.department} - ${getShiftTypeText(item.shift.shift_type)}`}
                      >
                        {/* Shift Info */}
                        <div className="flex items-center space-x-1 mb-2">
                          {getShiftTypeIcon(item.shift.shift_type)}
                          <Badge 
                            variant={getShiftTypeColor(item.shift.shift_type) as 'primary' | 'success' | 'warning' | 'purple'}
                            size="sm"
                            className="ml-1"
                          >
                            {getShiftTypeText(item.shift.shift_type)}
                          </Badge>
                        </div>
                        
                        {/* Department */}
                        <div className="text-xs text-gray-600 mb-2 font-medium">
                          {item.shift.department}
                        </div>

                        {/* Assigned Nurses */}
                        <div className="space-y-1">
                          {item.assignments.length > 0 ? (
                            item.assignments.map((assignment, assignmentIndex) => (
                              <div
                                key={assignmentIndex}
                                className={`text-xs px-2 py-1 rounded-md ${
                                  assignment.status === 'completed' 
                                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' 
                                    : assignment.status === 'on_leave'
                                    ? 'bg-red-100 text-red-800 border border-red-200'
                                    : 'bg-primary-100 text-primary-800 border border-primary-200'
                                }`}
                                title={`${assignment.user_name || 'ไม่ระบุ'} - ${assignment.status}`}
                              >
                                <div className="flex items-center justify-between">
                                  <span className="truncate font-medium">
                                    {assignment.user_name || 'ไม่ระบุ'}
                                  </span>
                                  <span className="text-xs opacity-75 ml-1">
                                    {assignment.status === 'completed' ? '✓' : 
                                     assignment.status === 'on_leave' ? '✗' : '○'}
                                  </span>
                                </div>
                              </div>
                            ))
                          ) : (
                            <div className="text-xs text-gray-500 italic text-center py-1">
                              ยังไม่มีคนจัดเวร
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Legend */}
        <Card className="p-6" hover>
          <CardHeader>
            <CardTitle level={4}>คำอธิบายสัญลักษณ์</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div className="flex items-center space-x-3">
                <div className="w-4 h-4 bg-primary-100 border-2 border-primary-200 rounded"></div>
                <span className="font-medium">เวรปกติ</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-4 h-4 bg-emerald-100 border-2 border-emerald-200 rounded"></div>
                <span className="font-medium">เสร็จสิ้น</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-4 h-4 bg-red-100 border-2 border-red-200 rounded"></div>
                <span className="font-medium">ลา</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-4 h-4 bg-gray-100 border-2 border-gray-200 rounded"></div>
                <span className="font-medium">ยังไม่มีคนจัดเวร</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default HeadNurseShiftsCalendar;
