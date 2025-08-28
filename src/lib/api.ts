import axios from 'axios';

// API Base URL
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://frontendtest-production-2019.up.railway.app/api';

// Create axios instance
export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// API Response types
export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'nurse' | 'head_nurse';
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Shift {
  id: string;
  date: string;
  start_time: string;
  end_time: string;
  shift_type: 'morning' | 'afternoon' | 'night';
  required_nurses: number;
  department: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface ShiftAssignment {
  id: string;
  user_id: string;
  shift_id: string;
  assigned_by: string;
  status: 'assigned' | 'completed' | 'on_leave';
  notes?: string;
  created_at: string;
  updated_at: string;
  // Joined data from backend
  user?: User;
  shift?: Shift;
  // Direct fields from backend JOIN queries
  user_name?: string;
  assigned_by_name?: string;
  date?: string;
  start_time?: string;
  end_time?: string;
  shift_type?: string;
  department?: string;
}

export interface LeaveRequest {
  id: string;
  shift_assignment_id: string;
  requested_by: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  admin_notes?: string;
  approved_by?: string;
  created_at: string;
  updated_at: string;
  // Joined data
  shift_assignment?: ShiftAssignment;
  // Direct fields from backend JOIN queries
  date?: string;
  start_time?: string;
  end_time?: string;
  shift_type?: string;
  department?: string;
  requested_by_name?: string;
  approved_by_name?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  user: User;
  token: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  role?: 'nurse' | 'head_nurse';
}

// Auth API functions
export const authApi = {
  login: async (credentials: LoginRequest): Promise<ApiResponse<LoginResponse>> => {
    const response = await apiClient.post('/auth/login', credentials);
    return response.data;
  },

  register: async (userData: RegisterRequest): Promise<ApiResponse<User>> => {
    const response = await apiClient.post('/auth/register', userData);
    return response.data;
  },

  getProfile: async (): Promise<ApiResponse<User>> => {
    const response = await apiClient.get('/auth/me');
    return response.data;
  },

  getUsers: async (): Promise<ApiResponse<User[]>> => {
    const response = await apiClient.get('/auth/users');
    return response.data;
  },
};

// Shifts API functions
export const shiftsApi = {
  getAll: async (filters?: {
    date?: string;
    shift_type?: string;
    department?: string;
    start_date?: string;
    end_date?: string;
  }): Promise<ApiResponse<Shift[]>> => {
    const response = await apiClient.get('/shifts', { params: filters });
    return response.data;
  },

  getCalendar: async (filters?: {
    start_date?: string;
    end_date?: string;
    department?: string;
  }): Promise<ApiResponse<Array<{
    shift: Shift;
    assignments: ShiftAssignment[];
  }>>> => {
    const response = await apiClient.get('/shifts/calendar', { params: filters });
    return response.data;
  },

  getById: async (id: string): Promise<ApiResponse<Shift>> => {
    const response = await apiClient.get(`/shifts/${id}`);
    return response.data;
  },

  create: async (shiftData: Partial<Shift>): Promise<ApiResponse<Shift>> => {
    const response = await apiClient.post('/shifts', shiftData);
    return response.data;
  },

  update: async (id: string, shiftData: Partial<Shift>): Promise<ApiResponse<Shift>> => {
    const response = await apiClient.put(`/shifts/${id}`, shiftData);
    return response.data;
  },

  delete: async (id: string): Promise<ApiResponse<void>> => {
    const response = await apiClient.delete(`/shifts/${id}`);
    return response.data;
  },
};

// Shift Assignments API functions
export const shiftAssignmentsApi = {
  getAll: async (filters?: {
    user_id?: string;
    shift_id?: string;
    status?: string;
  }): Promise<ApiResponse<ShiftAssignment[]>> => {
    const response = await apiClient.get('/shift-assignments', { params: filters });
    return response.data;
  },

  getById: async (id: string): Promise<ApiResponse<ShiftAssignment>> => {
    const response = await apiClient.get(`/shift-assignments/${id}`);
    return response.data;
  },

  create: async (assignmentData: {
    user_id: string;
    shift_id: string;
    notes?: string;
  }): Promise<ApiResponse<ShiftAssignment>> => {
    const response = await apiClient.post('/shift-assignments', assignmentData);
    return response.data;
  },

  update: async (id: string, assignmentData: {
    status?: string;
    notes?: string;
  }): Promise<ApiResponse<ShiftAssignment>> => {
    const response = await apiClient.put(`/shift-assignments/${id}`, assignmentData);
    return response.data;
  },

  delete: async (id: string): Promise<ApiResponse<void>> => {
    const response = await apiClient.delete(`/shift-assignments/${id}`);
    return response.data;
  },

  getByShiftId: async (shiftId: string): Promise<ApiResponse<ShiftAssignment[]>> => {
    const response = await apiClient.get(`/shift-assignments/shift/${shiftId}`);
    return response.data;
  },
};

// Leave Requests API functions
export const leaveRequestsApi = {
  getAll: async (filters?: {
    status?: string;
    requested_by?: string;
    shift_id?: string;
  }): Promise<ApiResponse<LeaveRequest[]>> => {
    const response = await apiClient.get('/leave-requests', { params: filters });
    return response.data;
  },

  getMyRequests: async (status?: string): Promise<ApiResponse<LeaveRequest[]>> => {
    const response = await apiClient.get('/leave-requests/my', { params: { status } });
    return response.data;
  },

  getPending: async (): Promise<ApiResponse<LeaveRequest[]>> => {
    const response = await apiClient.get('/leave-requests/pending');
    return response.data;
  },

  getById: async (id: string): Promise<ApiResponse<LeaveRequest>> => {
    const response = await apiClient.get(`/leave-requests/${id}`);
    return response.data;
  },

  create: async (requestData: {
    shift_assignment_id: string;
    reason: string;
  }): Promise<ApiResponse<LeaveRequest>> => {
    const response = await apiClient.post('/leave-requests', requestData);
    return response.data;
  },

  update: async (id: string, requestData: { reason?: string }): Promise<ApiResponse<LeaveRequest>> => {
    const response = await apiClient.put(`/leave-requests/${id}`, requestData);
    return response.data;
  },

  approve: async (id: string, approvalData: {
    status: 'approved' | 'rejected';
    admin_notes?: string;
  }): Promise<ApiResponse<LeaveRequest>> => {
    const response = await apiClient.patch(`/leave-requests/${id}/approve`, approvalData);
    return response.data;
  },

  delete: async (id: string): Promise<ApiResponse<void>> => {
    const response = await apiClient.delete(`/leave-requests/${id}`);
    return response.data;
  },
};

// My Schedule API functions
export const myScheduleApi = {
  getSchedule: async (filters?: {
    start_date?: string;
    end_date?: string;
    status?: string;
  }): Promise<ApiResponse<{
    schedule: ShiftAssignment[];
    groupedSchedule: Record<string, ShiftAssignment[]>;
    summary: {
      totalShifts: number;
      completedShifts: number;
      upcomingShifts: number;
      onLeaveShifts: number;
      dateRange: { start: string; end: string };
    };
  }>> => {
    const response = await apiClient.get('/my-schedule', { params: filters });
    return response.data;
  },

  getUpcoming: async (limit?: number): Promise<ApiResponse<ShiftAssignment[]>> => {
    const response = await apiClient.get('/my-schedule/upcoming', { params: { limit } });
    return response.data;
  },

  getToday: async (): Promise<ApiResponse<{
    date: string;
    shifts: ShiftAssignment[];
    totalShifts: number;
  }>> => {
    const response = await apiClient.get('/my-schedule/today');
    return response.data;
  },

  getWeek: async (): Promise<ApiResponse<{
    weekRange: { start: string; end: string };
    schedule: Record<string, ShiftAssignment[]>;
    totalShifts: number;
  }>> => {
    const response = await apiClient.get('/my-schedule/week');
    return response.data;
  },

  getMonth: async (month?: number, year?: number): Promise<ApiResponse<{
    month: number;
    year: number;
    schedule: Record<string, ShiftAssignment[]>;
    totalShifts: number;
    summary: {
      totalShifts: number;
      completedShifts: number;
      upcomingShifts: number;
      onLeaveShifts: number;
    };
  }>> => {
    const response = await apiClient.get('/my-schedule/month', { params: { month, year } });
    return response.data;
  },
};

// Utility functions
export const formatDate = (date: string): string => {
  return new Date(date).toLocaleDateString('th-TH', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

export const formatTime = (time: string): string => {
  return time;
};

export const getShiftTypeColor = (shiftType: string): string => {
  switch (shiftType) {
    case 'morning':
      return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    case 'afternoon':
      return 'bg-orange-100 text-orange-800 border-orange-200';
    case 'night':
      return 'bg-blue-100 text-blue-800 border-blue-200';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

export const getStatusColor = (status: string): string => {
  switch (status) {
    case 'assigned':
      return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'completed':
      return 'bg-green-100 text-green-800 border-green-200';
    case 'on_leave':
      return 'bg-red-100 text-red-800 border-red-200';
    case 'pending':
      return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    case 'approved':
      return 'bg-green-100 text-green-800 border-green-200';
    case 'rejected':
      return 'bg-red-100 text-red-800 border-red-200';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};
