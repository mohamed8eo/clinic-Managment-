import { apiClient } from "./axios";

export interface Specialization {
  name: string;
  doctorCount: number;
}

export interface Doctor {
  id: number;
  name: string;
  email: string;
  phone: string;
  specialization: string;
}

export interface TimeSlot {
  time: string;
  display: string;
}

export interface DoctorSlots {
  date: string;
  doctor: {
    id: number;
    name: string;
    specialization: string;
  };
  available: boolean;
  message?: string;
  totalSlots?: number;
  availableCount?: number;
  bookedCount?: number;
  slots: TimeSlot[];
}

export interface Booking {
  id: number;
  code: string;
  date: string;
  time: string;
  rawTime: string;
  status: string;
  statusBadge: {
    color: string;
    label: string;
  };
  reasonForVisit: string | null;
  notes: string | null;
  createdAt: string;
  doctor: {
    id: number;
    name: string;
    email: string;
    phone: string;
    specialization: string;
  };
}

export interface BookingsResponse {
  total: number;
  upcoming: {
    count: number;
    bookings: Booking[];
  };
  past: {
    count: number;
    bookings: Booking[];
  };
}

export interface CreateBookingData {
  doctorId: number;
  appointmentDate: string;
  appointmentTime: string;
  reasonForVisit?: string;
}

export interface UpdateBookingData {
  appointmentDate?: string;
  appointmentTime?: string;
  reasonForVisit?: string;
}

export interface CreateBookingResponse {
  success: boolean;
  message: string;
  booking: {
    id: number;
    code: string;
    date: string;
    time: string;
    status: string;
    reasonForVisit: string | null;
    doctor: {
      id: number;
      name: string;
      specialization: string;
    };
  };
}

export interface PatientProfile {
  id: number;
  email: string;
  fullName: string;
  phone: string;
  dateOfBirth: string;
  age: number;
  gender: string;
  address: string;
  profilePicture: string | null;
  role: string;
  createdAt: string;
  updatedAt: string;
}

export interface PatientStatistics {
  appointments: {
    total: number;
    completed: number;
    cancelled: number;
    booked: number;
    confirmed: number;
    noShow: number;
    upcoming: number;
  };
  doctors: {
    uniqueDoctorsVisited: number;
    topDoctors: Array<{
      id: number;
      name: string;
      specialization: string;
      profilePicture: string | null;
      visitCount: number;
    }>;
  };
  specializations: {
    topSpecializations: Array<{
      name: string;
      visitCount: number;
    }>;
  };
  timeline: {
    firstAppointment: string | null;
    lastAppointment: string | null;
    memberSince: string;
  };
}

export interface CompletePatientInfo {
  profile: PatientProfile;
  statistics: PatientStatistics;
}

export interface UpdateProfileData {
  fullName?: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: string;
  address?: string;
}

export interface MedicalHistoryItem {
  id: number;
  date: string;
  time: string;
  reasonForVisit: string;
  doctorNotes: string;
  doctor: {
    name: string;
    specialization: string;
  };
}

export const patientService = {
  async getSpecializations(): Promise<{ total: number; specializations: Specialization[] }> {
    const response = await apiClient.get("/patient/specializations");
    return response.data;
  },

  async getDoctorsBySpecialization(specialization: string): Promise<{
    specialization: string;
    totalDoctors: number;
    doctors: Doctor[];
  }> {
    const response = await apiClient.get(`/patient/doctors?specialization=${encodeURIComponent(specialization)}`);
    return response.data;
  },

  async getDoctorSlots(doctorId: number, date: string): Promise<DoctorSlots> {
    const response = await apiClient.get(`/patient/doctors/${doctorId}/slots?date=${date}`);
    return response.data;
  },

  async getBookings(): Promise<BookingsResponse> {
    const response = await apiClient.get("/patient/bookings");
    return response.data;
  },

  async getBookingById(id: number): Promise<Booking> {
    const response = await apiClient.get(`/patient/bookings/${id}`);
    return response.data;
  },

  async createBooking(data: CreateBookingData): Promise<CreateBookingResponse> {
    const response = await apiClient.post("/patient/bookings", data);
    return response.data;
  },

  async updateBooking(id: number, data: UpdateBookingData): Promise<{
    success: boolean;
    message: string;
    booking: Booking;
  }> {
    const response = await apiClient.patch(`/patient/bookings/${id}`, data);
    return response.data;
  },

  async cancelBooking(id: number): Promise<{
    success: boolean;
    message: string;
    cancelledAt: string;
  }> {
    const response = await apiClient.delete(`/patient/bookings/${id}`);
    return response.data;
  },

  async getProfile(): Promise<PatientProfile> {
    const response = await apiClient.get("/patient/profile");
    return response.data;
  },

  async getCompleteInfo(): Promise<CompletePatientInfo> {
    const response = await apiClient.get("/patient/info");
    return response.data;
  },

  async getStatistics(): Promise<PatientStatistics> {
    const response = await apiClient.get("/patient/statistics");
    return response.data;
  },

  async getMedicalHistory(): Promise<{
    totalRecords: number;
    recentVisits: MedicalHistoryItem[];
  }> {
    const response = await apiClient.get("/patient/medical-history");
    return response.data;
  },

  async updateProfile(data: UpdateProfileData): Promise<{
    success: boolean;
    message: string;
    profile: PatientProfile;
  }> {
    const response = await apiClient.patch("/patient/profile", data);
    return response.data;
  },

  async updateProfilePicture(imageUrl: string): Promise<{
    success: boolean;
    message: string;
    profilePicture: string;
  }> {
    const response = await apiClient.patch("/patient/profile-picture", { imageUrl });
    return response.data;
  },

  async deleteProfilePicture(): Promise<{
    success: boolean;
    message: string;
  }> {
    const response = await apiClient.delete("/patient/profile-picture");
    return response.data;
  },
};
