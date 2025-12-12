import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export interface Ambassador {
  id: string;
  name: string;
  email: string;
  community: string;
  country: string;
  role: "ambassador";
}

// Get all ambassadors
export const getAmbassadors = async (): Promise<Ambassador[]> => {
  const token = localStorage.getItem("token");
  const res = await axios.get(`${API_URL}/api/ambassador/ambassadors`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data.data;
};

// Create a new ambassador
export const createAmbassador = async (ambassador: {
  name: string;
  email: string;
  password: string;
  community: string;
  country: string;
  role?: string;
}): Promise<Ambassador> => {
  const token = localStorage.getItem("token");
  const res = await axios.post(`${API_URL}/api/ambassador/ambassador`, ambassador, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data.user;
};

// Update ambassador
export const updateAmbassador = async (
  id: string,
  updates: Partial<Ambassador>
): Promise<Ambassador> => {
  const token = localStorage.getItem("token");
  const res = await axios.put(`${API_URL}/api/ambassador/ambassador/${id}`, updates, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data.user;
};

// Delete ambassador
export const deleteAmbassador = async (id: string): Promise<void> => {
  const token = localStorage.getItem("token");
  await axios.delete(`${API_URL}/api/ambassador/ambassador/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
};

// Get total ambassador count
export const getTotalAmbassadorCount = async (): Promise<number> => {
  const token = localStorage.getItem("token");
  const res = await axios.get(`${API_URL}/api/ambassador/ambassador/ambassador-count`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  return res.data.total;
};