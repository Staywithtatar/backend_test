'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { myScheduleApi, leaveRequestsApi, ShiftAssignment, LeaveRequest, formatDate, formatTime, getStatusColor } from '@/lib/api';
import Layout from '@/components/layout/Layout';
import Card, { CardHeader, CardTitle, CardSubtitle, CardContent } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import { Calendar, Clock, MapPin, FileText, Plus, Trash2, AlertCircle } from '@/components/ui/Icons';
import toast from 'react-hot-toast';
import { MoonIcon, SunIcon, ClockIcon } from '@heroicons/react/24/outline';

export default function NurseLeaveRequest() {
  const { user } = useAuth();
  const [upcomingShifts, setUpcomingShifts] = useState<ShiftAssignment[]>([]);
  const [myLeaveRequests, setMyLeaveRequests] = useState<LeaveRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [selectedShift, setSelectedShift] = useState<ShiftAssignment | null>(null);
  const [reason, setReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setIsLoading(true);
      
      // Load upcoming shifts
      const shiftsResponse = await myScheduleApi.getUpcoming(20);
      if (shiftsResponse.success && shiftsResponse.data) {
        setUpcomingShifts(shiftsResponse.data);
      }

      // Load my leave requests
      const requestsResponse = await leaveRequestsApi.getMyRequests();
      if (requestsResponse.success && requestsResponse.data) {
        setMyLeaveRequests(requestsResponse.data);
      }
    } catch {
      toast.error('เกิดข้อผิดพลาดในการโหลดข้อมูล');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRequestLeave = async () => {
    if (!selectedShift || !reason.trim()) {
      toast.error('กรุณาเลือกเวรและระบุเหตุผล');
      return;
    }

    try {
      setIsSubmitting(true);
      const response = await leaveRequestsApi.create({
        shift_assignment_id: selectedShift.id,
        reason: reason.trim()
      });

      if (response.success) {
        toast.success('ส่งคำขอลาสำเร็จ');
        setShowRequestForm(false);
        setSelectedShift(null);
        setReason('');
        loadData(); // Reload data
      } else {
        toast.error(response.message || 'เกิดข้อผิดพลาดในการส่งคำขอ');
      }
    } catch {
      toast.error('เกิดข้อผิดพลาดในการส่งคำขอ');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancelRequest = async (requestId: string) => {
    if (!confirm('คุณต้องการยกเลิกคำขอลานี้หรือไม่?')) {
      return;
    }

    try {
      const response = await leaveRequestsApi.delete(requestId);
      if (response.success) {
        toast.success('ยกเลิกคำขอลาสำเร็จ');
        loadData(); // Reload data
      } else {
        toast.error(response.message || 'เกิดข้อผิดพลาดในการยกเลิกคำขอ');
      }
    } catch {
      toast.error('เกิดข้อผิดพลาดในการยกเลิกคำขอ');
    }
  };

  const getShiftTypeIcon = (shiftType: string) => {
    switch (shiftType) {
      case 'morning':
        return <span className="text-2xl">🌅</span>;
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

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <span className="text-lg">⏳</span>;
      case 'approved':
        return <span className="text-lg">✅</span>;
      case 'rejected':
        return <span className="text-lg">❌</span>;
      default:
        return <span className="text-lg">⏰</span>;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending':
        return 'รอการอนุมัติ';
      case 'approved':
        return 'อนุมัติแล้ว';
      case 'rejected':
        return 'ไม่อนุมัติ';
      default:
        return status;
    }
  };

  const canRequestLeave = (assignment: ShiftAssignment) => {
    // Check if there's already a pending or approved leave request
    const existingRequest = myLeaveRequests.find(
      req => req.shift_assignment_id === assignment.id && 
      (req.status === 'pending' || req.status === 'approved')
    );
    return !existingRequest;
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
        

        {/* Request Form */}
        {showRequestForm && (
          <Card className="p-6" hover>
            <CardHeader>
              <CardTitle level={3}>ส่งคำขอลา</CardTitle>
            </CardHeader>
            <CardContent>
              {selectedShift && (
                <div className="mb-6 p-4 bg-primary-50 rounded-lg border border-primary-200">
                  <h3 className="font-medium text-gray-900 mb-3">เวรที่เลือก:</h3>
                  <div className="flex items-center space-x-4">
                    <span className="text-2xl">
                      {getShiftTypeIcon(selectedShift.shift_type || selectedShift.shift?.shift_type || '')}
                    </span>
                    <div>
                      <div className="font-medium text-gray-900">
                        {getShiftTypeText(selectedShift.shift_type || selectedShift.shift?.shift_type || '')}
                      </div>
                      <div className="text-sm text-gray-600">
                        {formatDate(selectedShift.date || selectedShift.shift?.date || '')} • {formatTime(selectedShift.start_time || selectedShift.shift?.start_time || '')} - {formatTime(selectedShift.end_time || selectedShift.shift?.end_time || '')}
                      </div>
                      <div className="text-sm text-gray-600">
                        แผนก: {selectedShift.department || selectedShift.shift?.department}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label htmlFor="reason" className="block text-sm font-medium text-gray-700 mb-2">
                    เหตุผลการลา *
                  </label>
                  <textarea
                    id="reason"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="ระบุเหตุผลการลา..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors duration-200"
                    rows={4}
                    required
                  />
                </div>

                <div className="flex space-x-3">
                  <Button
                    onClick={handleRequestLeave}
                    disabled={isSubmitting || !reason.trim()}
                    variant="primary"
                    icon={<Plus className="w-4 h-4" />}
                  >
                    {isSubmitting ? 'กำลังส่ง...' : 'ส่งคำขอ'}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setShowRequestForm(false);
                      setSelectedShift(null);
                      setReason('');
                    }}
                  >
                    ยกเลิก
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Upcoming Shifts */}
        <Card className="h-full" hover>
          <CardHeader>
            <div className="flex items-center space-x-3">
              <Calendar className="w-6 h-6 text-primary-600" />
              <div>
                <CardTitle level={3}>เวรที่กำลังจะมาถึง</CardTitle>
                <CardSubtitle>เลือกเวรที่ต้องการขอลา</CardSubtitle>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {upcomingShifts.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Calendar className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p className="text-lg font-medium">ไม่มีเวรที่กำลังจะมาถึง</p>
                <p className="text-sm">ตรวจสอบอีกครั้งในภายหลัง</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {upcomingShifts.map((assignment) => (
                  <div key={assignment.id} className="p-4 bg-gray-50 rounded-lg border border-gray-200 hover:shadow-md transition-all duration-200">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center">
                        <span className="text-2xl mr-2">
                          {getShiftTypeIcon(assignment.shift_type || assignment.shift?.shift_type || '')}
                        </span>
                        <div>
                          <h3 className="font-medium text-gray-900">
                            {getShiftTypeText(assignment.shift_type || assignment.shift?.shift_type || '')}
                          </h3>
                          <p className="text-sm text-gray-500">
                            {assignment.department || assignment.shift?.department}
                          </p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-2 text-sm text-gray-600 mb-4">
                      <div className="flex items-center">
                        <Calendar className="w-4 h-4 mr-2" />
                        {formatDate(assignment.date || assignment.shift?.date || '')}
                      </div>
                      <div className="flex items-center">
                        <Clock className="w-4 h-4 mr-2" />
                        {formatTime(assignment.start_time || assignment.shift?.start_time || '')} - {formatTime(assignment.end_time || assignment.shift?.end_time || '')}
                      </div>
                      <div className="flex items-center">
                        <MapPin className="w-4 h-4 mr-2" />
                        {assignment.department || assignment.shift?.department}
                      </div>
                    </div>

                    {assignment.notes && (
                      <div className="mb-4 p-2 bg-white rounded text-sm text-gray-600 border border-gray-200">
                        <strong>หมายเหตุ:</strong> {assignment.notes}
                      </div>
                    )}

                    {canRequestLeave(assignment) ? (
                      <Button
                        onClick={() => {
                          setSelectedShift(assignment);
                          setShowRequestForm(true);
                        }}
                        variant="primary"
                        size="sm"
                        className="w-full"
                        icon={<Plus className="w-4 h-4" />}
                      >
                        ขออนุมัติลา
                      </Button>
                    ) : (
                      <div className="text-center">
                        <Badge variant="warning" size="sm">
                          <AlertCircle className="w-4 h-4 mr-1" />
                          มีคำขอลาอยู่แล้ว
                        </Badge>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* My Leave Requests */}
        <Card className="h-full" hover>
          <CardHeader>
            <div className="flex items-center space-x-3">
              <FileText className="w-6 h-6 text-amber-600" />
              <div>
                <CardTitle level={3}>คำขอลาของฉัน</CardTitle>
                <CardSubtitle>สถานะคำขอลาทั้งหมด</CardSubtitle>
              </div>
              <Badge variant="primary" size="sm">
                {myLeaveRequests.length}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            {myLeaveRequests.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <FileText className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p className="text-lg font-medium">ไม่มีคำขอลา</p>
                <p className="text-sm">คุณยังไม่ได้ส่งคำขอลาใดๆ</p>
              </div>
            ) : (
              <div className="space-y-3">
                {myLeaveRequests.map((request) => (
                  <div key={request.id} className="p-4 bg-gray-50 rounded-lg border border-gray-200 hover:shadow-md transition-all duration-200">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="text-center">
                          <div className="text-sm font-medium text-gray-900">
                            {formatDate(request.date || '').split(' ')[0]}
                          </div>
                          <div className="text-xs text-gray-500">
                            {formatDate(request.date || '').split(' ').slice(1).join(' ')}
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <span className="text-2xl">
                            {getShiftTypeIcon(request.shift_type || '')}
                          </span>
                          <div>
                            <div className="font-medium text-gray-900">
                              {getShiftTypeText(request.shift_type || '')}
                            </div>
                            <div className="text-sm text-gray-500">
                              {formatTime(request.start_time || '')} - {formatTime(request.end_time || '')}
                            </div>
                          </div>
                        </div>

                        <div className="text-sm text-gray-600">
                          <div><strong>เหตุผล:</strong> {request.reason}</div>
                          <div><strong>แผนก:</strong> {request.department}</div>
                          {request.admin_notes && (
                            <div><strong>หมายเหตุจากหัวหน้า:</strong> {request.admin_notes}</div>
                          )}
                        </div>
                      </div>
                        
                      <div className="flex items-center space-x-2">
                                                  <Badge variant={getStatusColor(request.status) as 'primary' | 'success' | 'warning' | 'danger' | 'default'}>
                          <span className="mr-1">{getStatusIcon(request.status)}</span>
                          {getStatusText(request.status)}
                        </Badge>
                        
                        {request.status === 'pending' && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleCancelRequest(request.id)}
                            className="text-red-600 border-red-600 hover:bg-red-50"
                            icon={<Trash2 className="w-4 h-4" />}
                          >
                            ยกเลิก
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}

