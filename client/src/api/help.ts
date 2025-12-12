import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

// Types
export interface HelpData {
  _id: string;
  name: string;
  email: string;
  description: string;
  user_id: any;
  createdAt: string;
  updatedAt: string;
}

// Submit new help request
export const createHelpRequest = async (
  name: string,
  email: string,
  description: string
): Promise<HelpData> => {
  const token = localStorage.getItem("token");

  const res = await axios.post(
    `${API_URL}/api/help`,
    { name, email, description },
    { headers: { Authorization: `Bearer ${token}` } }
  );

  return res.data.help;
};

// Get help requests of logged-in user
export const getMyHelpRequests = async (): Promise<HelpData[]> => {
  const token = localStorage.getItem("token");

  const res = await axios.get(`${API_URL}/api/help/my`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  return res.data.helps;
};

// Get all help requests (admin)
export const getHelpRequestsAdmin = async (): Promise<HelpData[]> => {
  const token = localStorage.getItem("token");

  const res = await axios.get(`${API_URL}/api/help`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  return res.data.helps;
};

// Delete help request (admin)
export const deleteHelpRequest = async (id: string): Promise<void> => {
  const token = localStorage.getItem("token");

  await axios.delete(`${API_URL}/api/help/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
};
