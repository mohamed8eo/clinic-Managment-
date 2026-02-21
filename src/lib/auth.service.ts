import { apiClient } from "@/lib/axios";
import { storage, type User } from "@/lib/storage";

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterPatientData {
  fullName: string;
  email: string;
  password: string;
  phone: string;
  gender: "male" | "female" | "other";
  dateOfBirth: string;
  address?: string;
}

export interface RegisterDoctorData {
  fullName: string;
  email: string;
  password: string;
  phone: string;
  specialization: string;
  licenseNumber: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export interface SocialUser {
  email: string;
  name: string;
  picture?: string;
}

export const authService = {
  // Login with email and password
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>(
      "/auth/login",
      credentials,
    );

    if (response.data.accessToken) {
      storage.setToken(response.data.accessToken);
      storage.setRefreshToken(response.data.refreshToken);
      storage.setUser(response.data.user);
    }

    return response.data;
  },

  // Register as patient
  async registerPatient(data: RegisterPatientData): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>(
      "/auth/sign-up/patient",
      data,
    );

    if (response.data.accessToken) {
      storage.setToken(response.data.accessToken);
      storage.setRefreshToken(response.data.refreshToken);
      storage.setUser(response.data.user);
    }

    return response.data;
  },

  // Register as doctor
  async registerDoctor(data: RegisterDoctorData): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>(
      "/auth/sign-up/docter",
      data,
    );

    if (response.data.accessToken) {
      storage.setToken(response.data.accessToken);
      storage.setRefreshToken(response.data.refreshToken);
      storage.setUser(response.data.user);
    }

    return response.data;
  },

  // Logout
  logout(): void {
    storage.clearAll();
    window.location.href = "/auth?mode=signin";
  },

  // Social Login: Redirects to backend OAuth endpoints
  loginWithGoogle(): void {
    const API_URL = apiClient.defaults.baseURL;
    window.location.href = `${API_URL}/auth/google/login`;
  },

  loginWithGithub(): void {
    const API_URL = apiClient.defaults.baseURL;
    window.location.href = `${API_URL}/auth/github/login`;
  },

  // Handle OAuth callback - extract token from URL and store it
  handleSocialCallback(): { success: boolean; user?: User } {
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");
    const refreshToken = params.get("refreshToken");

    if (token) {
      storage.setToken(token);

      if (refreshToken) {
        storage.setRefreshToken(refreshToken);
      }

      return { success: true };
    }

    return { success: false };
  },

  // Complete social profile after OAuth (phone, DOB, gender, address)
  async completeSocialProfile(data: {
    phone: string;
    dateOfBirth: string;
    gender: "male" | "female" | "other";
    address?: string;
  }): Promise<{ success: boolean; message: string; user: User }> {
    const response = await apiClient.post<{
      success: boolean;
      message: string;
      user: User;
    }>("/auth/socailProvider/moreInfo", data);

    if (response.data.user) {
      storage.setUser(response.data.user);
    }

    return response.data;
  },

  // Get current user
  getCurrentUser(): User | null {
    return storage.getUser();
  },

  // Check if user is authenticated
  isAuthenticated(): boolean {
    return storage.isAuthenticated();
  },
};
