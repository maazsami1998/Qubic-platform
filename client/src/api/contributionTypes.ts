import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export interface ContributionType {
  id: string;
  name: string;
  description: string;
  admin_id?: string;
  createdAt?: string;
}

// 🔹 Get all contribution types (Admin only)
export const getContributionTypes = async (): Promise<ContributionType[]> => {
  const token = localStorage.getItem("token");
  const res = await axios.get(`${API_URL}/api/contribution/contribution-types`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data.data;
};

// 🔹 Create new contribution type
export const createContributionType = async (data: {
  name: string;
  description: string;
}): Promise<ContributionType> => {
  const token = localStorage.getItem("token");
  const res = await axios.post(`${API_URL}/api/contribution/contribution-type`, data, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data.data;
};

// 🔹 Delete contribution type
export const deleteContributionType = async (id: string): Promise<void> => {
  const token = localStorage.getItem("token");
  await axios.delete(`${API_URL}/api/contribution/contribution-type/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
};

// Get contribution types by admin (for Ambassadors)
export const getContributionTypesAdminWise = async (adminId: string): Promise<ContributionType[]> => {
  const token = localStorage.getItem("token");
  if (!adminId) throw new Error("Admin ID is required");

  const res = await axios.get(`${API_URL}/api/contribution/contribution-types/admin-wise`, {
    headers: { Authorization: `Bearer ${token}` },
    params: { adminId }, // ✅ send adminId as query
  });

  return res.data.data;
};

export const getNotifications = async () => {
  const token = localStorage.getItem("token");
  const res = await axios.post(
    `${API_URL}/api/contribution/get-notifications`,
    {},
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return res.data.data;
};

export const markNotificationsAsRead = async (): Promise<void> => {
  const token = localStorage.getItem("token");
  await axios.post(
    `${API_URL}/api/contribution/mark-notifications-read`,
    {},
    { headers: { Authorization: `Bearer ${token}` } }
  );
};