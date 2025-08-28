'use client';

import React, { useState, useEffect } from 'react';
import Layout from '@/components/layout/Layout';
import Card, { CardHeader, CardTitle, CardSubtitle, CardContent } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import { leaveRequestsApi, LeaveRequest, formatDate, formatTime } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import toast from 'react-hot-toast';
import { FileText, Clock, CheckCircle, XCircle, Filter } from '@/components/ui/Icons';

const HeadNurseLeaveRequests = () => {
  const { user } = useAuth();
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [selectedRequest, setSelectedRequest] = useState<LeaveRequest | null>(null);
  const [showActionModal, setShowActionModal] = useState(false);
  const [actionType, setActionType] = useState<'approve' | 'reject'>('approve');
  const [adminNotes, setAdminNotes] = useState('');
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadLeaveRequests();
  }, []);

  const loadLeaveRequests = async () => {
    try {
      setIsLoading(true);
      const response = await leaveRequestsApi.getAll();
      if (response.success && response.data) {
        setLeaveRequests(response.data);
      }
    } catch {
      toast.error('เกิดข้อผิดพลาดในการโหลดคำขอลา');
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="warning" size="sm">รอการอนุมัติ</Badge>;
      case 'approved':
        return <Badge variant="success" size="sm">อนุมัติแล้ว</Badge>;
      case 'rejected':
        return <Badge variant="danger" size="sm">ไม่อนุมัติ</Badge>;
      default:
        return <Badge variant="default" size="sm">{status}</Badge>;
    }
  };

  const filteredRequests = leaveRequests.filter(request => {
    if (filter === 'all') return true;
    return request.status === filter;
  });

  const handleAction = (request: LeaveRequest, type: 'approve' | 'reject') => {
    setSelectedRequest(request);
    setActionType(type);
    setAdminNotes('');
    setShowActionModal(true);
  };

  const confirmAction = async () => {
    if (!selectedRequest || !adminNotes.trim()) {
      toast.error('กรุณากรอกหมายเหตุ');
      return;
    }

    try {
      setIsSubmitting(true);
      
      const response = await leaveRequestsApi.approve(selectedRequest.id, {
        status: actionType === 'approve' ? 'approved' : 'rejected',
        admin_notes: adminNotes.trim()
      });

      if (response.success) {
        const actionText = actionType === 'approve' ? 'อนุมัติ' : 'ปฏิเสธ';
        toast.success(`${actionText}คำขอลาเรียบร้อยแล้ว`);
        setShowActionModal(false);
        setSelectedRequest(null);
        setAdminNotes('');
        loadLeaveRequests(); // Reload data
      } else {
        toast.error(response.message || 'เกิดข้อผิดพลาดในการดำเนินการ');
      }
    } catch {
      toast.error('เกิดข้อผิดพลาดในการดำเนินการ');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getFilterButtonVariant = (filterValue: string) => {
    return filter === filterValue ? 'primary' : 'outline';
  };

  if (isLoading) {
    return (
      <Layout userRole="head-nurse" userName={user?.name || ''}>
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
    <Layout userRole="head-nurse" userName={user?.name || ''}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">จัดการคำขอลา</h1>
            <p className="text-lg text-gray-600">อนุมัติหรือปฏิเสธคำขอลาของพยาบาล</p>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="text-center p-6" hover>
            <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center mx-auto mb-3">
              <Clock className="w-6 h-6 text-amber-600" />
            </div>
            <div className="text-2xl font-bold text-amber-600 mb-1">
              {leaveRequests.filter(r => r.status === 'pending').length}
            </div>
            <div className="text-sm text-gray-600">รอการอนุมัติ</div>
          </Card>
          <Card className="text-center p-6" hover>
            <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center mx-auto mb-3">
              <CheckCircle className="w-6 h-6 text-emerald-600" />
            </div>
            <div className="text-2xl font-bold text-emerald-600 mb-1">
              {leaveRequests.filter(r => r.status === 'approved').length}
            </div>
            <div className="text-sm text-gray-600">อนุมัติแล้ว</div>
          </Card>
          <Card className="text-center p-6" hover>
            <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center mx-auto mb-3">
              <XCircle className="w-6 h-6 text-red-600" />
            </div>
            <div className="text-2xl font-bold text-red-600 mb-1">
              {leaveRequests.filter(r => r.status === 'rejected').length}
            </div>
            <div className="text-sm text-gray-600">ไม่อนุมัติ</div>
          </Card>
        </div>

        {/* Filter Buttons */}
        <Card className="p-6" hover>
          <CardHeader>
            <div className="flex items-center space-x-3">
              <Filter className="w-6 h-6 text-primary-600" />
              <div>
                <CardTitle level={3}>ตัวกรองคำขอลา</CardTitle>
                <CardSubtitle>เลือกดูคำขอลาตามสถานะ</CardSubtitle>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3">
              <Button
                variant={getFilterButtonVariant('all')}
                size="sm"
                onClick={() => setFilter('all')}
              >
                ทั้งหมด ({leaveRequests.length})
              </Button>
              <Button
                variant={getFilterButtonVariant('pending')}
                size="sm"
                onClick={() => setFilter('pending')}
              >
                รอการอนุมัติ ({leaveRequests.filter(r => r.status === 'pending').length})
              </Button>
              <Button
                variant={getFilterButtonVariant('approved')}
                size="sm"
                onClick={() => setFilter('approved')}
              >
                อนุมัติแล้ว ({leaveRequests.filter(r => r.status === 'approved').length})
              </Button>
              <Button
                variant={getFilterButtonVariant('rejected')}
                size="sm"
                onClick={() => setFilter('rejected')}
              >
                ไม่อนุมัติ ({leaveRequests.filter(r => r.status === 'rejected').length})
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Leave Requests Table */}
        <Card className="overflow-hidden" hover>
          <CardHeader>
            <div className="flex items-center space-x-3">
              <FileText className="w-6 h-6 text-purple-600" />
              <div>
                <CardTitle level={3}>รายการคำขอลา</CardTitle>
                <CardSubtitle>จัดการคำขอลาทั้งหมดในระบบ</CardSubtitle>
              </div>
              <Badge variant="primary" size="sm">
                {filteredRequests.length}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            {filteredRequests.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <FileText className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p className="text-lg font-medium">ไม่มีคำขอลาในระบบ</p>
                <p className="text-sm">หรือไม่มีคำขอลาที่ตรงกับตัวกรองที่เลือก</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-4 font-medium text-gray-700">พยาบาล</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">เวรวันที่</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">เวลา</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">แผนก</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">เหตุผล</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">วันที่ส่ง</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">สถานะ</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">การดำเนินการ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRequests.map((request) => (
                      <tr key={request.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-3 px-4 text-gray-900 font-medium">
                          {request.requested_by_name || '-'}
                        </td>
                        <td className="py-3 px-4 text-gray-700">
                          {request.date ? formatDate(request.date) : '-'}
                        </td>
                        <td className="py-3 px-4 text-gray-700">
                          {request.start_time && request.end_time ? 
                            `${formatTime(request.start_time)}-${formatTime(request.end_time)}` : 
                            '-'
                          }
                        </td>
                        <td className="py-3 px-4 text-gray-700">
                          {request.department || '-'}
                        </td>
                        <td className="py-3 px-4 text-gray-700">{request.reason}</td>
                        <td className="py-3 px-4 text-gray-700">{formatDate(request.created_at)}</td>
                        <td className="py-3 px-4">{getStatusBadge(request.status)}</td>
                        <td className="py-3 px-4">
                          {request.status === 'pending' ? (
                            <div className="flex space-x-2">
                              <Button
                                size="sm"
                                variant="success"
                                onClick={() => handleAction(request, 'approve')}
                                icon={<CheckCircle className="w-4 h-4" />}
                              >
                                อนุมัติ
                              </Button>
                              <Button
                                size="sm"
                                variant="danger"
                                onClick={() => handleAction(request, 'reject')}
                                icon={<XCircle className="w-4 h-4" />}
                              >
                                ปฏิเสธ
                              </Button>
                            </div>
                          ) : (
                            <div className="text-sm text-gray-500">
                              {request.admin_notes || '-'}
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Action Modal */}
        {showActionModal && selectedRequest && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <Card className="w-full max-w-md">
              <CardHeader>
                <CardTitle level={3}>
                  {actionType === 'approve' ? 'อนุมัติ' : 'ปฏิเสธ'} คำขอลา
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {/* Request Details */}
                  <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                    <div className="text-sm space-y-1">
                      <div><span className="font-medium">พยาบาล:</span> {selectedRequest.requested_by_name || '-'}</div>
                      <div><span className="font-medium">เวร:</span> {
                        selectedRequest.date && selectedRequest.start_time && selectedRequest.end_time ? 
                          `${formatDate(selectedRequest.date)} ${formatTime(selectedRequest.start_time)}-${formatTime(selectedRequest.end_time)}` : 
                          '-'
                      }</div>
                      <div><span className="font-medium">แผนก:</span> {selectedRequest.department || '-'}</div>
                      <div><span className="font-medium">เหตุผล:</span> {selectedRequest.reason}</div>
                    </div>
                  </div>

                  {/* Admin Notes */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      หมายเหตุ (บังคับ)
                    </label>
                    <textarea
                      value={adminNotes}
                      onChange={(e) => setAdminNotes(e.target.value)}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors duration-200"
                      placeholder={`หมายเหตุการ${actionType === 'approve' ? 'อนุมัติ' : 'ปฏิเสธ'}...`}
                      required
                    />
                  </div>

                  {/* Action Buttons */}
                  <div className="flex space-x-3">
                    <Button
                      variant="outline"
                      onClick={() => setShowActionModal(false)}
                      className="flex-1"
                    >
                      ยกเลิก
                    </Button>
                    <Button
                      onClick={confirmAction}
                      variant={actionType === 'approve' ? 'success' : 'danger'}
                      className="flex-1"
                      disabled={!adminNotes.trim() || isSubmitting}
                      icon={actionType === 'approve' ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                    >
                      {isSubmitting ? 'กำลังดำเนินการ...' : (actionType === 'approve' ? 'อนุมัติ' : 'ปฏิเสธ')}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default HeadNurseLeaveRequests;

