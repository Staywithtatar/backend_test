'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Layout from '@/components/layout/Layout';
import Card, { CardHeader, CardTitle, CardSubtitle, CardContent } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import { shiftsApi, shiftAssignmentsApi, authApi, Shift, ShiftAssignment, User, formatDate, formatTime, getStatusColor } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import toast from 'react-hot-toast';
import { Users, Calendar, Clock, CheckCircle, AlertCircle } from '@/components/ui/Icons';

interface AssignmentState {
  shiftId: string | null;
  nurseId: string | null;
  isProcessing: boolean;
}

interface ShiftWithAssignments extends Shift {
  currentAssignments: number;
  isFull: boolean;
  assignedNurseIds: string[];
}

const HeadNurseAssignments = () => {
  const { user } = useAuth();
  const [assignmentState, setAssignmentState] = useState<AssignmentState>({
    shiftId: null,
    nurseId: null,
    isProcessing: false
  });
  
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [nurses, setNurses] = useState<User[]>([]);
  const [assignments, setAssignments] = useState<ShiftAssignment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDepartment, setFilterDepartment] = useState('all');

  // Memoized data loading
  const loadData = useCallback(async () => {
    try {
      setIsLoading(true);
      
      const [shiftsResponse, nursesResponse, assignmentsResponse] = await Promise.all([
        shiftsApi.getAll(),
        authApi.getUsers(),
        shiftAssignmentsApi.getAll()
      ]);

      if (shiftsResponse.success && shiftsResponse.data) {
        setShifts(shiftsResponse.data);
      }

      if (nursesResponse.success && nursesResponse.data) {
        const availableNurses = nursesResponse.data.filter(u => u.role === 'nurse' && u.is_active);
        setNurses(availableNurses);
      }

      if (assignmentsResponse.success && assignmentsResponse.data) {
        setAssignments(assignmentsResponse.data);
      }
    } catch (error) {
      console.error('Error loading data:', error);
      toast.error('เกิดข้อผิดพลาดในการโหลดข้อมูล');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Enhanced shifts with assignment info
  const shiftsWithAssignments = useMemo((): ShiftWithAssignments[] => {
    return shifts.map(shift => {
      const shiftAssignments = assignments.filter(a => a.shift_id === shift.id);
      const currentAssignments = shiftAssignments.length;
      const isFull = currentAssignments >= shift.required_nurses;
      const assignedNurseIds = shiftAssignments.map(a => a.user_id);
      
      return {
        ...shift,
        currentAssignments,
        isFull,
        assignedNurseIds
      };
    });
  }, [shifts, assignments]);

  // Filtered data based on selection
  const filteredShifts = useMemo(() => {
    const filtered = shiftsWithAssignments.filter(shift => {
      const matchesSearch = shift.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           shift.shift_type.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesDepartment = filterDepartment === 'all' || shift.department === filterDepartment;
      
      // If a nurse is selected, only show shifts that:
      // 1. Are not full
      // 2. Don't already have this nurse assigned
      if (assignmentState.nurseId) {
        return matchesSearch && matchesDepartment && !shift.isFull && !shift.assignedNurseIds.includes(assignmentState.nurseId);
      }
      
      return matchesSearch && matchesDepartment;
    });

    // Sort by date and time
    return filtered.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [shiftsWithAssignments, searchTerm, filterDepartment, assignmentState.nurseId]);

  const filteredNurses = useMemo(() => {
    const filtered = nurses.filter(nurse => {
      const matchesSearch = nurse.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           nurse.email.toLowerCase().includes(searchTerm.toLowerCase());
      
      // If a shift is selected, only show nurses that:
      // 1. Are not already assigned to this shift
      // 2. Are available (not on leave, etc.)
      if (assignmentState.shiftId) {
        const selectedShift = shiftsWithAssignments.find(s => s.id === assignmentState.shiftId);
        if (selectedShift) {
          return matchesSearch && !selectedShift.assignedNurseIds.includes(nurse.id);
        }
      }
      
      return matchesSearch;
    });

    // Sort by name
    return filtered.sort((a, b) => a.name.localeCompare(b.name));
  }, [nurses, searchTerm, assignmentState.shiftId, shiftsWithAssignments]);

  // Get unique departments for filter
  const departments = useMemo(() => {
    return Array.from(new Set(shifts.map(shift => shift.department)));
  }, [shifts]);

  // Selection handlers
  const handleShiftSelect = useCallback((shiftId: string) => {
    setAssignmentState(prev => ({
      ...prev,
      shiftId: prev.shiftId === shiftId ? null : shiftId,
      nurseId: null // Reset nurse selection when shift changes
    }));
  }, []);

  const handleNurseSelect = useCallback((nurseId: string) => {
    setAssignmentState(prev => ({
      ...prev,
      nurseId: prev.nurseId === nurseId ? null : nurseId
    }));
  }, []);

  const clearSelection = useCallback(() => {
    setAssignmentState({
      shiftId: null,
      nurseId: null,
      isProcessing: false
    });
  }, []);

  // Assignment handler with better error handling
  const handleAssignment = useCallback(async () => {
    const { shiftId, nurseId } = assignmentState;
    if (!shiftId || !nurseId) return;

    const shift = shiftsWithAssignments.find(s => s.id === shiftId);
    const nurse = nurses.find(n => n.id === nurseId);
    
    if (!shift || !nurse) return;

    // Double-check if shift is still available
    if (shift.isFull) {
      toast.error('เวรนี้เต็มแล้ว กรุณาเลือกเวรอื่น');
      return;
    }

    // Double-check if nurse is still available for this shift
    if (shift.assignedNurseIds.includes(nurseId)) {
      toast.error('พยาบาลคนนี้ถูกจัดเวรนี้แล้ว');
      return;
    }

    try {
      setAssignmentState(prev => ({ ...prev, isProcessing: true }));
      
      const assignmentData = {
        user_id: nurseId,
        shift_id: shiftId,
        notes: `จัดเวรโดย ${user?.name || 'หัวหน้าพยาบาล'}`
      };

      const response = await shiftAssignmentsApi.create(assignmentData);
      
      if (response.success) {
        toast.success(`จัดเวร ${formatDate(shift.date)} ${formatTime(shift.start_time)}-${formatTime(shift.end_time)} ให้ ${nurse.name} เรียบร้อยแล้ว`);
        clearSelection();
        loadData(); // Reload data
      } else {
        toast.error(response.message || 'เกิดข้อผิดพลาดในการจัดเวร');
      }
    } catch (error: unknown) {
      console.error('Assignment error:', error);
      
      // Type guard for error with response property
      if (error && typeof error === 'object' && 'response' in error && 
          error.response && typeof error.response === 'object' && 'status' in error.response &&
          error.response.status === 409) {
        // Handle conflict - shift might be full or nurse already assigned
        if (shift.isFull) {
          toast.error('เวรนี้เต็มแล้ว กรุณาเลือกเวรอื่น');
        } else if (shift.assignedNurseIds.includes(nurseId)) {
          toast.error('พยาบาลคนนี้ถูกจัดเวรนี้แล้ว');
        } else {
          toast.error('ไม่สามารถจัดเวรได้ เนื่องจากข้อมูลไม่ตรงกัน กรุณาลองใหม่อีกครั้ง');
        }
        // Reload data to get latest state
        loadData();
      } else {
        toast.error('เกิดข้อผิดพลาดในการจัดเวร กรุณาลองใหม่อีกครั้ง');
      }
    } finally {
      setAssignmentState(prev => ({ ...prev, isProcessing: false }));
    }
  }, [assignmentState, shiftsWithAssignments, nurses, user?.name, clearSelection, loadData]);

  // Utility functions
  const getShiftTypeIcon = (shiftType: string) => {
    const icons = {
      morning: '🌅',
      afternoon: '☀️',
      night: '🌙'
    };
    return icons[shiftType as keyof typeof icons] || '⏰';
  };

  const getShiftTypeText = (shiftType: string) => {
    const texts = {
      morning: 'เวรเช้า',
      afternoon: 'เวรบ่าย',
      night: 'เวรดึก'
    };
    return texts[shiftType as keyof typeof texts] || shiftType;
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'success' | 'primary' | 'warning' | 'default'> = {
      available: 'success',
      assigned: 'primary',
      'on-leave': 'warning'
    };
    
    return (
      <Badge variant={variants[status] || 'default'} size="sm">
        {status === 'available' && 'พร้อมปฏิบัติงาน'}
        {status === 'assigned' && 'กำหนดเวรแล้ว'}
        {status === 'on-leave' && 'ลาพัก'}
        {!variants[status] && status}
      </Badge>
    );
  };

  if (isLoading) {
    return (
      <Layout userRole="head-nurse" userName={user?.name || ''}>
        <div className="space-y-6">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="h-96 bg-gray-200 rounded-xl"></div>
              <div className="h-96 bg-gray-200 rounded-xl"></div>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  const selectedShift = shiftsWithAssignments.find(s => s.id === assignmentState.shiftId);
  const selectedNurse = nurses.find(n => n.id === assignmentState.nurseId);
  const canAssign = selectedShift && selectedNurse && !assignmentState.isProcessing && !selectedShift.isFull;

  return (
    <Layout userRole="head-nurse" userName={user?.name || ''}>
      <div className="space-y-6">
        {/* Search and Filter Bar */}
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1 relative">
                <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  placeholder="ค้นหาเวรหรือพยาบาล..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <select
                value={filterDepartment}
                onChange={(e) => setFilterDepartment(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="all">ทุกแผนก</option>
                {departments.map(dept => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
              {(assignmentState.shiftId || assignmentState.nurseId) && (
                <Button
                  onClick={clearSelection}
                  variant="outline"
                  icon={<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>}
                >
                  ล้างการเลือก
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Available Shifts */}
          <Card className="h-full" hover>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Calendar className="w-6 h-6 text-primary-600" />
                  <div>
                    <CardTitle level={3}>เวรที่พร้อมจัดสรร</CardTitle>
                    <CardSubtitle>
                      {assignmentState.nurseId 
                        ? `เวรที่ ${selectedNurse?.name} สามารถเข้าร่วมได้`
                        : 'เลือกเวรที่ต้องการจัดสรร'
                      }
                    </CardSubtitle>
                  </div>
                </div>
                <Badge variant="warning" size="sm">
                  {filteredShifts.length}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              {filteredShifts.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <CheckCircle className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p className="text-lg font-medium">ไม่มีเวรที่พร้อมจัดสรร</p>
                  <p className="text-sm">
                    {assignmentState.nurseId 
                      ? `${selectedNurse?.name} ไม่สามารถเข้าร่วมเวรใดได้`
                      : 'ทุกเวรได้รับการจัดสรรแล้ว'
                    }
                  </p>
                </div>
              ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {filteredShifts.map((shift) => (
                    <div
                      key={shift.id}
                      className={`p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 ${
                        assignmentState.shiftId === shift.id
                          ? 'border-primary-500 bg-primary-50 ring-2 ring-primary-200'
                          : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
                      }`}
                      onClick={() => handleShiftSelect(shift.id)}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="font-medium text-gray-900">
                          {formatDate(shift.date)}
                        </div>
                        <div className="flex items-center space-x-2">
                          <div className="text-sm text-gray-600 bg-gray-100 px-2 py-1 rounded">
                            {shift.currentAssignments}/{shift.required_nurses} คน
                          </div>
                          {shift.isFull && (
                            <Badge variant="danger" size="sm">
                              เต็ม
                            </Badge>
                          )}
                        </div>
                      </div>
                      <div className="text-sm text-gray-600 mb-2">
                        <span className="mr-2">{getShiftTypeIcon(shift.shift_type)}</span>
                        {getShiftTypeText(shift.shift_type)} • {formatTime(shift.start_time)}-{formatTime(shift.end_time)}
                      </div>
                      <div className="text-sm text-gray-500">
                        แผนก: {shift.department}
                      </div>
                      {shift.currentAssignments > 0 && (
                        <div className="mt-2 text-xs text-gray-500">
                          พยาบาลที่เข้าร่วม: {shift.currentAssignments} คน
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Available Nurses */}
          <Card className="h-full" hover>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Users className="w-6 h-6 text-emerald-600" />
                  <div>
                    <CardTitle level={3}>พยาบาลที่พร้อมปฏิบัติงาน</CardTitle>
                    <CardSubtitle>
                      {assignmentState.shiftId 
                        ? `พยาบาลที่สามารถเข้าร่วมเวร ${formatDate(selectedShift?.date || '')} ได้`
                        : 'เลือกพยาบาลที่ต้องการจัดเวร'
                      }
                    </CardSubtitle>
                  </div>
                </div>
                <Badge variant="success" size="sm">
                  {filteredNurses.length}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              {filteredNurses.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <AlertCircle className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p className="text-lg font-medium">ไม่มีพยาบาลที่พร้อมปฏิบัติงาน</p>
                  <p className="text-sm">
                    {assignmentState.shiftId 
                      ? 'ไม่มีพยาบาลที่สามารถเข้าร่วมเวรนี้ได้'
                      : 'ตรวจสอบสถานะพยาบาลอีกครั้ง'
                    }
                  </p>
                </div>
              ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {filteredNurses.map((nurse) => (
                    <div
                      key={nurse.id}
                      className={`p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 ${
                        assignmentState.nurseId === nurse.id
                          ? 'border-emerald-500 bg-emerald-50 ring-2 ring-emerald-200'
                          : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
                      }`}
                      onClick={() => handleNurseSelect(nurse.id)}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="font-medium text-gray-900">{nurse.name}</div>
                        {getStatusBadge('available')}
                      </div>
                      <div className="text-sm text-gray-600 mb-1">
                        {nurse.email}
                      </div>
                      <div className="text-xs text-gray-500">
                        สมัครเมื่อ: {formatDate(nurse.created_at)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Assignment Summary and Action */}
        {canAssign && (
          <Card className="border-2 border-blue-200 bg-blue-50">
            <CardHeader>
              <CardTitle level={3} className="text-blue-900">สรุปการจัดเวร</CardTitle>
              <CardSubtitle className="text-blue-700">ตรวจสอบข้อมูลก่อนยืนยัน</CardSubtitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                {/* Shift Details */}
                <div className="p-4 bg-white rounded-lg border border-blue-200">
                  <h4 className="font-medium text-gray-900 mb-3 flex items-center">
                    <Calendar className="w-4 h-4 mr-2 text-blue-600" />
                    เวรที่เลือก
                  </h4>
                  <div className="space-y-2 text-sm">
                    <div><span className="font-medium">วันที่:</span> {formatDate(selectedShift.date)}</div>
                    <div><span className="font-medium">เวลา:</span> {formatTime(selectedShift.start_time)}-{formatTime(selectedShift.end_time)}</div>
                    <div><span className="font-medium">ประเภท:</span> {getShiftTypeText(selectedShift.shift_type)}</div>
                    <div><span className="font-medium">แผนก:</span> {selectedShift.department}</div>
                    <div><span className="font-medium">สถานะ:</span> 
                      <Badge variant="success" size="sm" className="ml-2">
                        พร้อมจัดสรร ({selectedShift.currentAssignments}/{selectedShift.required_nurses})
                      </Badge>
                    </div>
                  </div>
                </div>

                {/* Nurse Details */}
                <div className="p-4 bg-white rounded-lg border border-emerald-200">
                  <h4 className="font-medium text-gray-900 mb-3 flex items-center">
                    <Users className="w-4 h-4 mr-2 text-emerald-600" />
                    พยาบาลที่เลือก
                  </h4>
                  <div className="space-y-2 text-sm">
                    <div><span className="font-medium">ชื่อ:</span> {selectedNurse.name}</div>
                    <div><span className="font-medium">อีเมล:</span> {selectedNurse.email}</div>
                    <div><span className="font-medium">สถานะ:</span> ใช้งาน</div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-3">
                <Button
                  onClick={clearSelection}
                  variant="outline"
                  size="lg"
                >
                  ยกเลิก
                </Button>
                <Button
                  onClick={handleAssignment}
                  disabled={assignmentState.isProcessing}
                  variant="primary"
                  size="lg"
                  icon={<CheckCircle className="w-5 h-5" />}
                >
                  {assignmentState.isProcessing ? 'กำลังจัดเวร...' : `จัดเวรให้ ${selectedNurse.name}`}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Warning for Full Shifts */}
        {selectedShift && selectedShift.isFull && (
          <Card className="border-2 border-red-200 bg-red-50">
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
                <div>
                  <h4 className="font-medium text-red-900">เวรเต็มแล้ว</h4>
                  <p className="text-sm text-red-700">
                    เวร {formatDate(selectedShift.date)} {formatTime(selectedShift.start_time)}-{formatTime(selectedShift.end_time)} เต็มแล้ว 
                    ไม่สามารถจัดพยาบาลเพิ่มได้
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Assignment History */}
        <Card className="overflow-hidden" hover>
          <CardHeader>
            <div className="flex items-center space-x-3">
              <Clock className="w-6 h-6 text-purple-600" />
              <div>
                <CardTitle level={3}>ประวัติการจัดเวรล่าสุด</CardTitle>
                <CardSubtitle>การจัดเวร 10 รายการล่าสุด</CardSubtitle>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {assignments.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Clock className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p className="text-lg font-medium">ไม่มีประวัติการจัดเวร</p>
                <p className="text-sm">เริ่มจัดเวรเพื่อดูประวัติ</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-4 font-medium text-gray-700">วันที่</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">เวลา</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">พยาบาล</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">แผนก</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">สถานะ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {assignments.slice(0, 10).map((assignment) => (
                      <tr key={assignment.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-3 px-4 text-gray-900">
                          {assignment.date ? formatDate(assignment.date) : '-'}
                        </td>
                        <td className="py-3 px-4 text-gray-700">
                          {assignment.start_time && assignment.end_time 
                            ? `${formatTime(assignment.start_time)}-${formatTime(assignment.end_time)}` 
                            : '-'}
                        </td>
                        <td className="py-3 px-4 text-gray-700">
                          {assignment.user_name || '-'}
                        </td>
                        <td className="py-3 px-4 text-gray-700">
                          {assignment.department || '-'}
                        </td>
                        <td className="py-3 px-4">
                          <Badge variant={getStatusColor(assignment.status) as 'primary' | 'success' | 'warning' | 'danger' | 'default'}>
                            {assignment.status === 'assigned' && 'จัดเวรแล้ว'}
                            {assignment.status === 'completed' && 'เสร็จสิ้น'}
                            {assignment.status === 'on_leave' && 'ลา'}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default HeadNurseAssignments;


