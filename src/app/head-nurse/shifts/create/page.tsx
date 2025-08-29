'use client';

import React, { useState } from 'react';
import Layout from '@/components/layout/Layout';
import Card, { CardHeader, CardTitle, CardSubtitle, CardContent } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { shiftsApi } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import toast from 'react-hot-toast';
import { ArrowLeft, Calendar, Clock, Users, MapPin, FileText, Plus } from '@/components/ui/Icons';

const CreateShift = () => {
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

  const shiftTypes = [
    { value: 'morning', label: 'เช้า (08:00-16:00)', startTime: '08:00', endTime: '16:00', icon: <span className="text-2xl">🌅</span> },
    { value: 'afternoon', label: 'บ่าย (16:00-00:00)', startTime: '16:00', endTime: '00:00', icon: <span className="text-2xl">☀️</span> },
    { value: 'night', label: 'ดึก (00:00-08:00)', startTime: '00:00', endTime: '08:00', icon: <span className="text-2xl">🌙</span> },
    { value: 'custom', label: 'กำหนดเอง', startTime: '', endTime: '', icon: <span className="text-2xl">⏰</span> }
  ];

  const departments = [
    'หอผู้ป่วยใน',
    'หอผู้ป่วยนอก',
    'ห้องฉุกเฉิน',
    'ห้องผ่าตัด',
    'ห้องคลอด'
  ];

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
      } else {
        toast.error(response.message || 'เกิดข้อผิดพลาดในการสร้างเวร');
      }
    } catch {
      toast.error('เกิดข้อผิดพลาดในการสร้างเวร');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout userRole="head-nurse" userName={user?.name || ''}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center space-x-4">
            <Button
              onClick={() => window.location.href = '/head-nurse/shifts'}
              variant="outline"
              size="sm"
              icon={<ArrowLeft className="w-4 h-4" />}
            >
              กลับ
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">สร้างเวรใหม่</h1>
              <p className="text-lg text-gray-600">สร้างเวรใหม่สำหรับพยาบาลในแผนกต่างๆ</p>
            </div>
          </div>
        </div>

        {/* Shift Creation Form */}
        <Card className="overflow-hidden" hover>
          <CardHeader className="bg-gradient-to-r from-primary-600 to-primary-700 text-white">
            <div className="flex items-center space-x-3">
              <Plus className="w-6 h-6" />
              <div>
                <CardTitle level={3} className="text-white">ข้อมูลเวรใหม่</CardTitle>
                <CardSubtitle className="text-primary-100">กรอกข้อมูลเพื่อสร้างเวรใหม่</CardSubtitle>
              </div>
            </div>
          </CardHeader>
          
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Date */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                    <Calendar className="w-4 h-4 mr-2 text-primary-600" />
                    วันที่
                  </label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors duration-200"
                    required
                  />
                </div>

                {/* Department */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                    <MapPin className="w-4 h-4 mr-2 text-primary-600" />
                    แผนก
                  </label>
                  <select
                    value={formData.department}
                    onChange={(e) => setFormData(prev => ({ ...prev, department: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors duration-200"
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
                <label className="block text-sm font-medium text-gray-700 mb-3 flex items-center">
                  <Clock className="w-4 h-4 mr-2 text-primary-600" />
                  ประเภทเวร <span className="text-red-500">*</span>
                </label>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {shiftTypes.map((type) => (
                    <label
                      key={type.value}
                      className={`p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 ${
                        formData.shift_type === type.value
                          ? 'border-primary-500 bg-primary-50 shadow-md'
                          : 'border-gray-200 hover:border-gray-300 bg-white hover:shadow-sm'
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
                        <div className="text-2xl mb-2">{type.icon}</div>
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
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors duration-200"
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
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors duration-200"
                      required
                    />
                  </div>
                </div>
              )}

              {/* Required Nurses */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                  <Users className="w-4 h-4 mr-2 text-primary-600" />
                  จำนวนพยาบาลที่ต้องการ
                </label>
                <input
                  type="number"
                  min="1"
                  value={formData.required_nurses}
                  onChange={(e) => setFormData(prev => ({ ...prev, required_nurses: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors duration-200"
                  placeholder="เช่น 3"
                  required
                />
              </div>

              {/* Notes */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                  <FileText className="w-4 h-4 mr-2 text-primary-600" />
                  หมายเหตุ (ไม่บังคับ)
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors duration-200"
                  placeholder="หมายเหตุเพิ่มเติมเกี่ยวกับเวรนี้..."
                />
              </div>

              {/* Submit Button */}
              <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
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
                  variant="primary"
                  loading={loading}
                  disabled={loading}
                  icon={<Plus className="w-4 h-4" />}
                >
                  {loading ? 'กำลังสร้างเวร...' : 'สร้างเวร'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default CreateShift;
