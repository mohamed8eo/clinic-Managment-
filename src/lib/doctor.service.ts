import { apiClient } from "./axios";

export interface DoctorDashboardStats {
  today: {
    total: number;
    completed: number;
    remaining: number;
  };
  week: {
    total: number;
  };
  month: {
    total: number;
  };
  totalPatients: number;
  nextAppointment: {
    time: string;
    patientName: string;
    code: string;
  } | null;
}

export interface DoctorAppointment {
  id: number;
  code: string;
  date: string;
  time: string;
  rawTime: string;
  status: string;
  reasonForVisit: string | null;
  notes: string | null;
  patient: {
    id: number;
    name: string;
    email: string;
    phone: string;
    gender: string | null;
    dateOfBirth: string | null;
    address: string | null;
  };
}

export interface BlockedTime {
  id: number;
  doctor_id: number;
  blocked_date: string;
  start_time: string | null;
  end_time: string | null;
  is_full_day: boolean;
  reason: string | null;
  created_at: string;
}

export interface DoctorReport {
  period: string;
  dateRange: {
    from: string;
    to: string;
  };
  stats: {
    totalAppointments: number;
    completed: number;
    cancelled: number;
    booked: number;
    confirmed: number;
    noShow: number;
    uniquePatients: number;
    completionRate: number;
    cancellationRate: number;
  };
  dailyBreakdown: Array<{
    date: string;
    total: number;
    completed: number;
    cancelled: number;
  }>;
  topReasons: Array<{
    reason: string;
    count: number;
  }>;
  busiestSlots: Array<{
    time: string;
    count: number;
  }>;
}

export interface DoctorPatient {
  id: number;
  name: string;
  email: string;
  phone: string;
  gender: string | null;
  dateOfBirth: string | null;
  address: string | null;
  totalVisits: number;
  lastVisit: string;
}

export interface PatientVisit {
  id: number;
  code: string;
  date: string;
  time: string;
  status: string;
  reason: string | null;
  notes: string | null;
  doctor?: {
    name: string;
    specialization: string | null;
  };
}

export interface DoctorProfile {
  id: number;
  fullName: string;
  email: string;
  phone: string | null;
  gender: string | null;
  dateOfBirth: string | null;
  address: string | null;
  specialization: string | null;
  licenseNumber: string | null;
  createdAt: string;
}

export const doctorService = {
  async getProfile(): Promise<DoctorProfile> {
    const response = await apiClient.get("/doctor/profile");
    return response.data;
  },

  async updateProfile(data: {
    fullName?: string;
    phone?: string;
    gender?: string;
    dateOfBirth?: string;
    address?: string;
    specialization?: string;
  }): Promise<DoctorProfile> {
    const response = await apiClient.patch("/doctor/profile", data);
    return response.data;
  },

  async getDashboardStats(): Promise<DoctorDashboardStats> {
    const response = await apiClient.get("/doctor/dashboard");
    return response.data;
  },

  async getPatients(): Promise<{
    totalCount: number;
    patients: DoctorPatient[];
  }> {
    const response = await apiClient.get("/doctor/patients");
    return response.data;
  },

  async getPatientHistory(patientId: number): Promise<{
    totalCount: number;
    visits: PatientVisit[];
  }> {
    const response = await apiClient.get(`/doctor/patients/${patientId}/history`);
    return response.data;
  },

  async getTodayAppointments(): Promise<{
    date: string;
    totalCount: number;
    appointments: DoctorAppointment[];
  }> {
    const response = await apiClient.get("/doctor/appointments/today");
    return response.data;
  },

  async getWeekAppointments(): Promise<{
    weekStart: string;
    weekEnd: string;
    totalCount: number;
    days: Array<{
      date: string;
      dayName: string;
      appointments: DoctorAppointment[];
      count: number;
    }>;
  }> {
    const response = await apiClient.get("/doctor/appointments/week");
    return response.data;
  },

  async getMonthAppointments(): Promise<{
    month: string;
    year: number;
    totalCount: number;
    days: Array<{
      date: string;
      dayName: string;
      appointments: DoctorAppointment[];
      count: number;
    }>;
  }> {
    const response = await apiClient.get("/doctor/appointments/month");
    return response.data;
  },

  async getAvailableSlots(date: string): Promise<{
    date: string;
    available: boolean;
    message?: string;
    totalSlots?: number;
    availableCount?: number;
    bookedCount?: number;
    slots: Array<{
      time: string;
      display: string;
      isAvailable: boolean;
    }>;
  }> {
    const response = await apiClient.get(`/doctor/slots?date=${date}`);
    return response.data;
  },

  async blockTime(data: {
    date: string;
    startTime?: string;
    endTime?: string;
    isFullDay: boolean;
    reason?: string;
  }): Promise<{
    success: boolean;
    message: string;
    blockedTime: BlockedTime;
  }> {
    const response = await apiClient.post("/doctor/block-time", data);
    return response.data;
  },

  async unblockTime(blockId: number): Promise<{
    success: boolean;
    message: string;
  }> {
    const response = await apiClient.delete(`/doctor/block-time/${blockId}`);
    return response.data;
  },

  async getBlockedTimes(): Promise<{
    totalCount: number;
    blockedTimes: BlockedTime[];
  }> {
    const response = await apiClient.get("/doctor/block-time");
    return response.data;
  },

  async getReport(period: "day" | "week" | "month" | "year" = "day"): Promise<DoctorReport> {
    const response = await apiClient.get(`/doctor/report?period=${period}`);
    return response.data;
  },

  async updateAppointmentStatus(
    appointmentId: number,
    status: string,
    notes?: string
  ): Promise<{
    success: boolean;
    message: string;
    appointment: any;
  }> {
    const response = await apiClient.patch(
      `/doctor/appointments/${appointmentId}/status`,
      { status, notes }
    );
    return response.data;
  },
};
