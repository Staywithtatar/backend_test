'use client';

import React, { useState, useEffect } from 'react';
import Layout from '@/components/layout/Layout';
import Card, { CardHeader, CardTitle, CardSubtitle, CardContent } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import { shiftsApi, shiftAssignmentsApi, authApi, Shift, ShiftAssignment, User, formatDate, formatTime, getStatusColor } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import toast from 'react-hot-toast';
import { Users, Calendar, Clock, CheckCircle, AlertCircle } from '@/components/ui/Icons';

const HeadNurseAssignments = () => {
  const { user } = useAuth();
  const [selectedShift, setSelectedShift] = useState<Shift | null>(null);
  const [selectedNurse, setSelectedNurse] = useState<User | null>(null);
  const [showAssignmentModal, setShowAssignmentModal] = useState(false);
  const [unassignedShifts, setUnassignedShifts] = useState<Shift[]>([]);
  const [availableNurses, setAvailableNurses] = useState<User[]>([]);
  const [recentAssignments, setRecentAssignments] = useState<ShiftAssignment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setIsLoading(true);
      
      // Load unassigned shifts
      const shiftsResponse = await shiftsApi.getAll();
      if (shiftsResponse.success && shiftsResponse.data) {
        setUnassignedShifts(shiftsResponse.data);
      }

      // Load available nurses
      const nursesResponse = await authApi.getUsers();
      if (nursesResponse.success && nursesResponse.data) {
        const nurses = nursesResponse.data.filter(u => u.role === 'nurse' && u.is_active);
        setAvailableNurses(nurses);
      }

      // Load recent assignments with populated data
      const assignmentsResponse = await shiftAssignmentsApi.getAll();
      if (assignmentsResponse.success && assignmentsResponse.data) {
        // Backend already provides populated data with user_name, shift details, etc.
        setRecentAssignments(assignmentsResponse.data.slice(0, 10));
      }
    } catch {
      toast.error('เกิดข้อผิดพลาดในการโหลดข้อมูล');
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'available':
        return <Badge variant="success" size="sm">พร้อมปฏิบัติงาน</Badge>;
      case 'assigned':
        return <Badge variant="primary" size="sm">กำหนดเวรแล้ว</Badge>;
      case 'on-leave':
        return <Badge variant="warning" size="sm">ลาพัก</Badge>;
      default:
        return <Badge variant="default" size="sm">{status}</Badge>;
    }
  };

  const handleShiftSelect = (shift: Shift) => {
    setSelectedShift(shift);
    setSelectedNurse(null);
  };

  const handleNurseSelect = (nurse: User) => {
    setSelectedNurse(nurse);
  };

  const handleAssignment = () => {
    if (selectedShift && selectedNurse) {
      setShowAssignmentModal(true);
    }
  };

  const confirmAssignment = async () => {
    if (!selectedShift || !selectedNurse) return;

    try {
      setIsSubmitting(true);
      
      const assignmentData = {
        user_id: selectedNurse.id,
        shift_id: selectedShift.id,
        notes: `จัดเวรโดย ${user?.name}`
      };

      const response = await shiftAssignmentsApi.create(assignmentData);
      
      if (response.success) {
        toast.success(`จัดเวร ${formatDate(selectedShift.date)} ${formatTime(selectedShift.start_time)}-${formatTime(selectedShift.end_time)} ให้ ${selectedNurse.name} เรียบร้อยแล้ว`);
        setShowAssignmentModal(false);
        setSelectedShift(null);
        setSelectedNurse(null);
        loadData(); // Reload data
      } else {
        toast.error(response.message || 'เกิดข้อผิดพลาดในการจัดเวร');
      }
    } catch {
      toast.error('เกิดข้อผิดพลาดในการจัดเวร');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getShiftTypeIcon = (shiftType: string) => {
    switch (shiftType) {
      case 'morning':
        return '🌅';
      case 'afternoon':
        return '☀️';
      case 'night':
        return '🌙';
      default:
        return '⏰';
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

  return (
    <Layout userRole="head-nurse" userName={user?.name || ''}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">จัดเวรให้พยาบาล</h1>
            <p className="text-lg text-gray-600">จัดเวรที่ยังไม่ได้กำหนดให้พยาบาล</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Unassigned Shifts */}
          <Card className="h-full" hover>
            <CardHeader>
              <div className="flex items-center space-x-3">
                <Calendar className="w-6 h-6 text-primary-600" />
                <div>
                  <CardTitle level={3}>เวรที่ยังไม่ได้จัด</CardTitle>
                  <CardSubtitle>เลือกเวรที่ต้องการจัดสรร</CardSubtitle>
                </div>
                <Badge variant="warning" size="sm">
                  {unassignedShifts.length}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              {unassignedShifts.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <CheckCircle className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p className="text-lg font-medium">ไม่มีเวรที่ยังไม่ได้จัด</p>
                  <p className="text-sm">ทุกเวรได้รับการจัดสรรแล้ว</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {unassignedShifts.map((shift) => (
                    <div
                      key={shift.id}
                      className={`p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 ${
                        selectedShift?.id === shift.id
                          ? 'border-primary-500 bg-primary-50'
                          : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
                      }`}
                      onClick={() => handleShiftSelect(shift)}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="font-medium text-gray-900">
                          {formatDate(shift.date)} - {formatTime(shift.start_time)}-{formatTime(shift.end_time)}
                        </div>
                        <div className="text-sm text-gray-600 bg-gray-100 px-2 py-1 rounded">
                          ต้องการ {shift.required_nurses} คน
                        </div>
                      </div>
                      <div className="text-sm text-gray-600 mb-2">
                        <span className="mr-2">{getShiftTypeIcon(shift.shift_type)}</span>
                        {getShiftTypeText(shift.shift_type)} • แผนก: {shift.department}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Available Nurses */}
          <Card className="h-full" hover>
            <CardHeader>
              <div className="flex items-center space-x-3">
                <Users className="w-6 h-6 text-emerald-600" />
                <div>
                  <CardTitle level={3}>พยาบาลที่พร้อมปฏิบัติงาน</CardTitle>
                  <CardSubtitle>เลือกพยาบาลที่ต้องการจัดเวร</CardSubtitle>
                </div>
                <Badge variant="success" size="sm">
                  {availableNurses.length}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              {availableNurses.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <AlertCircle className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p className="text-lg font-medium">ไม่มีพยาบาลที่พร้อมปฏิบัติงาน</p>
                  <p className="text-sm">ตรวจสอบสถานะพยาบาลอีกครั้ง</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {availableNurses.map((nurse) => (
                    <div
                      key={nurse.id}
                      className={`p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 ${
                        selectedNurse?.id === nurse.id
                          ? 'border-emerald-500 bg-emerald-50'
                          : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
                      }`}
                      onClick={() => handleNurseSelect(nurse)}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="font-medium text-gray-900">{nurse.name}</div>
                        {getStatusBadge('available')}
                      </div>
                      <div className="text-sm text-gray-600 mb-1">
                        อีเมล: {nurse.email}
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

        {/* Assignment Actions */}
        {selectedShift && selectedNurse && (
          <Card className="p-6" hover>
            <CardHeader>
              <CardTitle level={3}>การจัดเวร</CardTitle>
              <CardSubtitle>ยืนยันการจัดเวรให้พยาบาล</CardSubtitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                {/* Selected Shift Details */}
                <div className="p-4 bg-primary-50 rounded-lg border border-primary-200">
                  <h4 className="font-medium text-gray-900 mb-3 flex items-center">
                    <Calendar className="w-4 h-4 mr-2 text-primary-600" />
                    เวรที่เลือก
                  </h4>
                  <div className="space-y-2 text-sm">
                    <div><span className="font-medium">วันที่:</span> {formatDate(selectedShift.date)}</div>
                    <div><span className="font-medium">เวลา:</span> {formatTime(selectedShift.start_time)}-{formatTime(selectedShift.end_time)}</div>
                    <div><span className="font-medium">ประเภท:</span> {getShiftTypeText(selectedShift.shift_type)}</div>
                    <div><span className="font-medium">แผนก:</span> {selectedShift.department}</div>
                    <div><span className="font-medium">ต้องการ:</span> {selectedShift.required_nurses} คน</div>
                  </div>
                </div>

                {/* Selected Nurse Details */}
                <div className="p-4 bg-emerald-50 rounded-lg border border-emerald-200">
                  <h4 className="font-medium text-gray-900 mb-3 flex items-center">
                    <Users className="w-4 h-4 mr-2 text-emerald-600" />
                    พยาบาลที่เลือก
                  </h4>
                  <div className="space-y-2 text-sm">
                    <div><span className="font-medium">ชื่อ:</span> {selectedNurse.name}</div>
                    <div><span className="font-medium">อีเมล:</span> {selectedNurse.email}</div>
                    <div><span className="font-medium">สถานะ:</span> {selectedNurse.is_active ? 'ใช้งาน' : 'ไม่ใช้งาน'}</div>
                    <div><span className="font-medium">สมัครเมื่อ:</span> {formatDate(selectedNurse.created_at)}</div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <Button
                  onClick={handleAssignment}
                  variant="primary"
                  size="lg"
                  icon={<CheckCircle className="w-5 h-5" />}
                >
                  จัดเวรให้ {selectedNurse.name}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Assignment Confirmation Modal */}
        {showAssignmentModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <Card className="w-full max-w-md">
              <CardHeader>
                <CardTitle level={3}>ยืนยันการจัดเวร</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <p className="text-gray-600">
                    คุณต้องการจัดเวร {selectedShift?.date} {formatTime(selectedShift?.start_time || '')}-{formatTime(selectedShift?.end_time || '')} 
                    ให้ {selectedNurse?.name} หรือไม่?
                  </p>
                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg">
                    <p className="text-sm text-amber-800">
                      ⚠️ การจัดเวรนี้จะไม่สามารถยกเลิกได้หลังจากยืนยัน
                    </p>
                  </div>
                  <div className="flex space-x-3">
                    <Button
                      variant="outline"
                      onClick={() => setShowAssignmentModal(false)}
                      className="flex-1"
                    >
                      ยกเลิก
                    </Button>
                    <Button
                      onClick={confirmAssignment}
                      disabled={isSubmitting}
                      variant="primary"
                      className="flex-1"
                      icon={<CheckCircle className="w-4 h-4" />}
                    >
                      {isSubmitting ? 'กำลังจัดเวร...' : 'ยืนยัน'}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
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
            {recentAssignments.length === 0 ? (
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
                    {recentAssignments.map((assignment) => (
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

