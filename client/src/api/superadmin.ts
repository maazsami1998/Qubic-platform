import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export interface Admin {
  id: string;
  name: string;
  email: string;
  community: string;
  country: string;
  role: "admin";
}

// Get all admins
export const getAdmins = async (): Promise<Admin[]> => {
  const token = localStorage.getItem("token");
  const res = await axios.get(`${API_URL}/api/superadmin/admins`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data.data;
};

// Create a new admin
export const createAdmin = async (admin: {
  name: string;
  email: string;
  password: string;
  community: string;
  country: string;
  role?: string; // 👈 optional or general
}): Promise<Admin> => {
  const token = localStorage.getItem("token");
  const res = await axios.post(`${API_URL}/api/superadmin/admin`, admin, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data.user;
};

// Update admin
export const updateAdmin = async (
  id: string,
  updates: Partial<Admin>
): Promise<Admin> => {
  const token = localStorage.getItem("token");
  const res = await axios.put(`${API_URL}/api/superadmin/admin/${id}`, updates, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data.user;
};

// Delete admin
export const deleteAdmin = async (id: string): Promise<void> => {
  const token = localStorage.getItem("token");
  await axios.delete(`${API_URL}/api/superadmin/admin/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
};
