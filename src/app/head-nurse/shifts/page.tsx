'use client';

import React, { useState, useEffect } from 'react';
import Layout from '@/components/layout/Layout';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { shiftsApi, Shift, formatDate, formatTime } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import toast from 'react-hot-toast';
import { MoonIcon, SunIcon, ClockIcon } from '@heroicons/react/24/outline';

const HeadNurseShifts = () => {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    date: '',
    start_time: '',
    end_time: '',
    shift_type: undefined as 'morning' | 'afternoon' | 'night' | 'custom' | undefined,
    required_nurses: '',
    department: 'หอผู้ป่วยใน',
    notes: ''
  });
  const [loading, setLoading] = useState(false);
  const [showBatchCreate, setShowBatchCreate] = useState(false);
  const [recentShifts, setRecentShifts] = useState<Shift[]>([]);
  const [isLoadingShifts, setIsLoadingShifts] = useState(true);

  const shiftTypes = [
    { value: 'morning', label: 'เช้า (08:00-16:00)', startTime: '08:00', endTime: '16:00' },
    { value: 'afternoon', label: 'บ่าย (16:00-00:00)', startTime: '16:00', endTime: '00:00' },
    { value: 'night', label: 'ดึก (00:00-08:00)', startTime: '00:00', endTime: '08:00' },
    { value: 'custom', label: 'กำหนดเอง', startTime: '', endTime: '' }
  ];

  const departments = [
    'หอผู้ป่วยใน',
    'หอผู้ป่วยนอก',
    'ห้องฉุกเฉิน',
    'ห้องผ่าตัด',
    'ห้องคลอด'
  ];

  useEffect(() => {
    loadRecentShifts();
  }, []);

  const loadRecentShifts = async () => {
    try {
      setIsLoadingShifts(true);
      const response = await shiftsApi.getAll();
      if (response.success && response.data) {
        setRecentShifts(response.data.slice(0, 10)); // Show last 10 shifts
      }
    } catch {
      toast.error('เกิดข้อผิดพลาดในการโหลดเวรล่าสุด');
    } finally {
      setIsLoadingShifts(false);
    }
  };

  const handleShiftTypeChange = (shiftType: 'morning' | 'afternoon' | 'night' | 'custom' | undefined) => {
    if (!shiftType) {
      setFormData(prev => ({
        ...prev,
        shift_type: undefined,
        start_time: '',
        end_time: ''
      }));
      return;
    }
    
    const selectedType = shiftTypes.find(type => type.value === shiftType);
    if (selectedType && selectedType.value !== 'custom') {
      setFormData(prev => ({
        ...prev,
        shift_type: shiftType,
        start_time: selectedType.startTime,
        end_time: selectedType.endTime
      }));
    } else {
      setFormData(prev => ({ 
        ...prev, 
        shift_type: shiftType,
        start_time: '',
        end_time: ''
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.date || !formData.shift_type || !formData.start_time || !formData.end_time || !formData.required_nurses || !formData.department) {
      toast.error('กรุณาเลือกประเภทเวรและกรอกข้อมูลให้ครบถ้วน');
      return;
    }

    setLoading(true);
    
    try {
      const shiftData = {
        date: formData.date,
        start_time: formData.start_time,
        end_time: formData.end_time,
        shift_type: formData.shift_type === 'custom' ? 'morning' : formData.shift_type,
        required_nurses: parseInt(formData.required_nurses),
        department: formData.department,
        notes: formData.notes
      };

      const response = await shiftsApi.create(shiftData);
      
      if (response.success) {
        toast.success('สร้างเวรเรียบร้อยแล้ว');
        setFormData({
          date: '',
          start_time: '',
          end_time: '',
          shift_type: undefined,
          required_nurses: '',
          department: 'หอผู้ป่วยใน',
          notes: ''
        });
        loadRecentShifts(); // Reload recent shifts
      } else {
        toast.error(response.message || 'เกิดข้อผิดพลาดในการสร้างเวร');
      }
    } catch {
      toast.error('เกิดข้อผิดพลาดในการสร้างเวร');
    } finally {
      setLoading(false);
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

  return (
    <Layout userRole="head-nurse" userName={user?.name || ''}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
          
          <div className="mt-4 lg:mt-0 space-x-2">
            <Button
              onClick={() => window.location.href = '/head-nurse/shifts/calendar'}
              variant="outline"
              size="sm"
            >
              ดูปฏิทินเวร
            </Button>
            <Button
              onClick={() => window.location.href = '/head-nurse/shifts/create'}
              variant="outline"
              size="sm"
            >
              สร้างเวรใหม่
            </Button>
          </div>
        </div>

        {/* Shift Creation Form */}
        <Card>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">ข้อมูลเวรใหม่</h2>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Date */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  วันที่
                </label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                />
              </div>

              {/* Department */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  แผนก
                </label>
                <select
                  value={formData.department}
                  onChange={(e) => setFormData(prev => ({ ...prev, department: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                >
                  {departments.map((dept) => (
                    <option key={dept} value={dept}>{dept}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Shift Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                ประเภทเวร <span className="text-red-500">*</span>
              </label>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {shiftTypes.map((type) => (
                  <label
                    key={type.value}
                    className={`p-3 border-2 rounded-lg cursor-pointer transition-colors ${
                      formData.shift_type === type.value
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300 bg-white'
                    }`}
                  >
                    <input
                      type="radio"
                      name="shiftType"
                      value={type.value}
                      checked={formData.shift_type === type.value}
                      onChange={() => handleShiftTypeChange(type.value as 'morning' | 'afternoon' | 'night' | 'custom')}
                      className="sr-only"
                    />
                    <div className="text-center">
                      <div className="font-medium text-gray-900">{type.label}</div>
                      {type.startTime && type.endTime && (
                        <div className="text-sm text-gray-600">{type.startTime} - {type.endTime}</div>
                      )}
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Custom Time (if custom shift type) */}
            {formData.shift_type === 'custom' && formData.shift_type !== undefined && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    เวลาเริ่ม
                  </label>
                  <input
                    type="time"
                    value={formData.start_time}
                    onChange={(e) => setFormData(prev => ({ ...prev, start_time: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    เวลาสิ้นสุด
                  </label>
                  <input
                    type="time"
                    value={formData.end_time}
                    onChange={(e) => setFormData(prev => ({ ...prev, end_time: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
              </div>
            )}

            {/* Required Nurses */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                จำนวนพยาบาลที่ต้องการ
              </label>
              <input
                type="number"
                min="1"
                value={formData.required_nurses}
                onChange={(e) => setFormData(prev => ({ ...prev, required_nurses: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="เช่น 3"
                required
              />
            </div>

            {/* Notes */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                หมายเหตุ (ไม่บังคับ)
              </label>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="หมายเหตุเพิ่มเติมเกี่ยวกับเวรนี้..."
              />
            </div>

            {/* Submit Button */}
            <div className="flex justify-end space-x-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setFormData({
                    date: '',
                    start_time: '',
                    end_time: '',
                    shift_type: 'morning',
                    required_nurses: '',
                    department: 'หอผู้ป่วยใน',
                    notes: ''
                  });
                }}
              >
                ล้างข้อมูล
              </Button>
              <Button
                type="submit"
                loading={loading}
                disabled={loading}
              >
                {loading ? 'กำลังสร้างเวร...' : 'สร้างเวร'}
              </Button>
            </div>
          </form>
        </Card>

        {/* Recent Created Shifts */}
        <Card>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">เวรที่สร้างล่าสุด</h3>
          {isLoadingShifts ? (
            <div className="animate-pulse">
              <div className="h-32 bg-gray-200 rounded"></div>
            </div>
          ) : recentShifts.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p>ไม่มีเวรในระบบ</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-medium text-gray-700">วันที่</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">เวลา</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">ประเภท</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">แผนก</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">จำนวนพยาบาล</th>
                  </tr>
                </thead>
                <tbody>
                  {recentShifts.map((shift) => (
                    <tr key={shift.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4 text-gray-900">{formatDate(shift.date)}</td>
                      <td className="py-3 px-4 text-gray-700">
                        {formatTime(shift.start_time)} - {formatTime(shift.end_time)}
                      </td>
                      <td className="py-3 px-4 text-gray-700">
                        <span className="flex items-center">
                          <span className="mr-2">{getShiftTypeIcon(shift.shift_type)}</span>
                          {getShiftTypeText(shift.shift_type)}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-gray-700">{shift.department}</td>
                      <td className="py-3 px-4 text-gray-700">{shift.required_nurses}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        {/* Batch Create Modal */}
        {showBatchCreate && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <Card className="w-full max-w-2xl">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">สร้างหลายเวร</h3>
              <div className="space-y-4">
                <p className="text-gray-600">
                  สร้างเวรหลายวันพร้อมกัน โดยเลือกช่วงวันที่และประเภทเวร
                </p>
                {/* Add batch create form here */}
                <div className="flex justify-end space-x-3">
                  <Button
                    variant="outline"
                    onClick={() => setShowBatchCreate(false)}
                  >
                    ยกเลิก
                  </Button>
                  <Button>
                    สร้างหลายเวร
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default HeadNurseShifts;

