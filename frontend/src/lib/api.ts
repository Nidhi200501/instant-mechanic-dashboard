import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface Booking {
  id: string;
  bookingCode: string;
  customerId: string;
  mechanicId?: string | null;
  serviceId: string;
  vehicleMake: string;
  vehicleModel: string;
  vehicleYear: number;
  vehicleRegNo: string;
  status: 'PENDING' | 'ASSIGNED' | 'ON_THE_WAY' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  amount: number;
  createdAt: string;
  updatedAt: string;
  customer?: {
    id: string;
    name: string;
    email: string;
    phone: string;
    avatar?: string;
  };
  mechanic?: {
    id: string;
    name: string;
    phone: string;
    avatar?: string;
    rating: number;
  } | null;
  service?: {
    id: string;
    name: string;
    category: 'REPAIR' | 'MAINTENANCE' | 'EMERGENCY';
    price: number;
  };
}

export interface Mechanic {
  id: string;
  name: string;
  phone: string;
  status: 'AVAILABLE' | 'ON_JOB' | 'OFFLINE';
  rating: number;
  completedJobs: number;
  latitude: number;
  longitude: number;
  avatar?: string;
  activeBooking?: Booking | null;
}

export interface DashboardStats {
  totalBookings: number;
  todaysBookings: number;
  completedBookings: number;
  pendingBookings: number;
  inProgressBookings: number;
  cancelledBookings: number;
  totalRevenue: number;
  activeMechanicsCount: number;
  totalCustomers: number;
  growthRates: {
    revenue: number;
    bookings: number;
    activeMechanics: number;
    customers: number;
  };
}

export interface DashboardAnalytics {
  revenueOverTime: Array<{ date: string; revenue: number; bookings: number }>;
  statusBreakdown: Array<{ status: string; count: number }>;
  categoryBreakdown: Array<{ category: string; count: number; revenue: number }>;
}

export const fetchDashboardStats = async (): Promise<DashboardStats> => {
  const res = await api.get('/dashboard/stats');
  return res.data.data;
};

export const fetchDashboardAnalytics = async (): Promise<DashboardAnalytics> => {
  const res = await api.get('/dashboard/analytics');
  return res.data.data;
};

export const fetchBookings = async (params: {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}) => {
  const res = await api.get('/bookings', { params });
  return res.data;
};

export const fetchMechanics = async (): Promise<Mechanic[]> => {
  const res = await api.get('/mechanics');
  return res.data.data;
};

export const updateBookingStatus = async (id: string, status: string, mechanicId?: string) => {
  const res = await api.patch(`/bookings/${id}/status`, { status, mechanicId });
  return res.data;
};

export const toggleSimulator = async () => {
  const res = await api.post('/simulator/toggle');
  return res.data;
};

export const fetchSimulatorStatus = async (): Promise<{ isRunning: boolean }> => {
  const res = await api.get('/simulator/status');
  return res.data;
};
