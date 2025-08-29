'use client';

import { useEffect, useState, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { myScheduleApi, ShiftAssignment } from '@/lib/api';
import Layout from '@/components/layout/Layout';
import Card, { CardHeader, CardTitle, CardSubtitle, CardContent } from '@/components/ui/Card';
import Button from '@/components/ui/Button';

import { Calendar, Clock, MapPin, TrendingUp, Filter, ChevronLeft, ChevronRight } from '@/components/ui/Icons';
import toast from 'react-hot-toast';
import { MoonIcon, SunIcon, ClockIcon } from '@heroicons/react/24/outline';

export default function NurseSchedule() {
  const { user } = useAuth();
  const [schedule, setSchedule] = useState<ShiftAssignment[]>([]);
  const [filteredSchedule, setFilteredSchedule] = useState<ShiftAssignment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [calendarDays, setCalendarDays] = useState<Array<{
    date: Date;
    isCurrentMonth: boolean;
    shifts: ShiftAssignment[];
  }>>([]);

  const loadSchedule = useCallback(async () => {
    try {
      setIsLoading(true);
      const startDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1).toISOString().split('T')[0];
      const endDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0).toISOString().split('T')[0];
      
      console.log('📅 Loading schedule for:', { startDate, endDate });
      
      const response = await myScheduleApi.getSchedule({
        start_date: startDate,
        end_date: endDate
      });
      
      console.log('📅 Schedule API response:', response);
      
      if (response.success && response.data) {
        setSchedule(response.data.schedule);
        console.log('📅 Loaded schedule:', response.data.schedule);
      } else {
        console.error('📅 Schedule API error:', response.message);
        toast.error(response.message || 'เกิดข้อผิดพลาดในการโหลดตารางเวร');
      }
    } catch {
      console.error('📅 Error loading schedule');
      toast.error('เกิดข้อผิดพลาดในการโหลดตารางเวร');
    } finally {
      setIsLoading(false);
    }
  }, [currentMonth]);

  const filterSchedule = useCallback(() => {
    let filtered = schedule;
    
    if (statusFilter !== 'all') {
      filtered = filtered.filter(assignment => assignment.status === statusFilter);
    }
    
    setFilteredSchedule(filtered);
  }, [schedule, statusFilter]);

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
      shifts: ShiftAssignment[];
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
      const dateStr = date.toISOString().split('T')[0];
      const shifts = filteredSchedule.filter(assignment => 
        assignment.date === dateStr || assignment.shift?.date === dateStr
      );
      
      days.push({
        date,
        isCurrentMonth: true,
        shifts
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
  }, [filteredSchedule, currentMonth]);

  useEffect(() => {
    loadSchedule();
  }, [loadSchedule]);

  useEffect(() => {
    filterSchedule();
  }, [filterSchedule]);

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
        return <span className="text-sm">🌅</span>;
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
        return 'เช้า';
      case 'afternoon':
        return 'บ่าย';
      case 'night':
        return 'ดึก';
      default:
        return shiftType;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'assigned':
        return 'ได้รับมอบหมาย';
      case 'completed':
        return 'เสร็จสิ้น';
      case 'on_leave':
        return 'ลา';
      default:
        return status;
    }
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  if (isLoading) {
    return (
      <Layout userRole="nurse" userName={user?.name || ''}>
        <div className="space-y-6">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
            <div className="h-96 bg-gray-200 rounded-xl"></div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout userRole="nurse" userName={user?.name || ''}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">ปฏิทินเวรของฉัน</h1>
            <p className="text-lg text-gray-600">
              ดูปฏิทินเวรการทำงานของตัวเองแบบปฏิทิน
            </p>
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
                <Filter className="w-5 h-5 text-gray-500" />
                <span className="text-sm font-medium text-gray-700">ตัวกรอง:</span>
              </div>
              
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors duration-200"
              >
                <option value="all">สถานะทั้งหมด</option>
                <option value="assigned">ได้รับมอบหมาย</option>
                <option value="completed">เสร็จสิ้น</option>
                <option value="on_leave">ลา</option>
              </select>
            </div>
          </div>
        </Card>

        {/* Calendar */}
        <Card className="overflow-hidden" hover>
          <CardHeader className="bg-gradient-to-r from-primary-600 to-primary-700 text-white">
            <div className="flex items-center space-x-3">
              <Calendar className="w-6 h-6" />
              <div>
                <CardTitle level={3} className="text-white">ปฏิทินเวร</CardTitle>
                <CardSubtitle className="text-primary-100">
                  {currentMonth.toLocaleDateString('th-TH', { 
                    year: 'numeric', 
                    month: 'long' 
                  })}
                </CardSubtitle>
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
                  className={`min-h-[140px] p-3 border border-gray-200 transition-all duration-200 ${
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

                  {/* Shifts */}
                  <div className="space-y-2">
                    {day.shifts.map((shift, shiftIndex) => (
                      <div
                        key={shiftIndex}
                        className={`text-xs p-2 rounded-lg border ${
                          shift.status === 'completed' 
                            ? 'bg-emerald-100 text-emerald-800 border-emerald-200' 
                            : shift.status === 'on_leave'
                            ? 'bg-red-100 text-red-800 border-red-200'
                            : 'bg-primary-100 text-primary-800 border-primary-200'
                        }`}
                        title={`${getShiftTypeText(shift.shift_type || shift.shift?.shift_type || '')} - ${getStatusText(shift.status)}`}
                      >
                        <div className="flex items-center space-x-1 mb-1">
                          {getShiftTypeIcon(shift.shift_type || shift.shift?.shift_type || '')}
                          <span className="truncate font-medium">
                            {getShiftTypeText(shift.shift_type || shift.shift?.shift_type || '')}
                          </span>
                        </div>
                        <div className="text-xs opacity-75 truncate">
                          {shift.department || shift.shift?.department || '-'}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Summary */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="text-center p-6" hover>
            <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center mx-auto mb-3">
              <Calendar className="w-6 h-6 text-primary-600" />
            </div>
            <div className="text-2xl font-bold text-primary-600 mb-1">
              {schedule.length}
            </div>
            <div className="text-sm text-gray-600">เวรทั้งหมด</div>
          </Card>
          <Card className="text-center p-6" hover>
            <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center mx-auto mb-3">
              <TrendingUp className="w-6 h-6 text-emerald-600" />
            </div>
            <div className="text-2xl font-bold text-emerald-600 mb-1">
              {schedule.filter(s => s.status === 'completed').length}
            </div>
            <div className="text-sm text-gray-600">เสร็จสิ้น</div>
          </Card>
          <Card className="text-center p-6" hover>
            <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center mx-auto mb-3">
              <Clock className="w-6 h-6 text-amber-600" />
            </div>
            <div className="text-2xl font-bold text-amber-600 mb-1">
              {schedule.filter(s => s.status === 'assigned').length}
            </div>
            <div className="text-sm text-gray-600">ได้รับมอบหมาย</div>
          </Card>
          <Card className="text-center p-6" hover>
            <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center mx-auto mb-3">
              <MapPin className="w-6 h-6 text-red-600" />
            </div>
            <div className="text-2xl font-bold text-red-600 mb-1">
              {schedule.filter(s => s.status === 'on_leave').length}
            </div>
            <div className="text-sm text-gray-600">ลา</div>
          </Card>
        </div>
      </div>
    </Layout>
  );
}

