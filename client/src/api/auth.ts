import axios from "axios";

// API_URL is assumed to be defined by environment variables (e.g., in a .env.local file)
// const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000"; 
const API_URL = "http://localhost:5000"; // Hardcoded for completeness

// Interface for login response
export interface LoginResponse {
  user: {
    id: string;
    email: string;
    role: string;
    admin_id?: string;
  };
  token: string;
}

// Interface for register request
export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

// Interface for register response
export interface RegisterResponse {
  user: {
    id: string;
    email: string;
    role: string;
    admin_id?: string;
  };
  token: string;
}

// Login function
export const loginUser = async (email: string, password: string): Promise<LoginResponse> => {
  try {
    const res = await axios.post<LoginResponse>(`${API_URL}/api/auth/login`, { email, password });
    return res.data;
  } catch (err: any) {
    console.error(err.response?.data || err.message);
    throw err;
  }
};

// Register function
export const registerUser = async (data: RegisterRequest): Promise<RegisterResponse> => {
  try {
    const res = await axios.post<RegisterResponse>(`${API_URL}/api/auth/register`, data);
    return res.data;
  } catch (err: any) {
    console.error(err.response?.data || err.message);
    throw err;
  }
};

// Forgot Password
export const forgotPassword = async (email: string): Promise<{ message: string }> => {
  try {
    const res = await axios.post(`${API_URL}/api/auth/forgot-password`, { email });
    return res.data;
  } catch (err: any) {
    console.error(err.response?.data || err.message);
    throw err;
  }
};

// Reset Password
export const resetPassword = async (token: string, password: string): Promise<{ message: string }> => {
  try {
    const res = await axios.post(`${API_URL}/api/auth/reset-password/${token}`, { password });
    return res.data;
  } catch (err: any) {
    console.error(err.response?.data || err.message);
    throw err;
  }
};