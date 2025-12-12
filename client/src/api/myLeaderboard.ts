import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

// Types
export interface AmbassadorData {
  _id: string;
  name: string;
  email: string;
  community: string;
  country: string;
  totalContributions: number;
}

// Get top 5 ambassadors under the same admin
export const getTopAmbassadors = async (): Promise<AmbassadorData[]> => {
  const token = localStorage.getItem("token");

  const res = await axios.get(`${API_URL}/api/my-leaderboard/top-five`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  return res.data; // should return an array of AmbassadorData
};

export interface Top10AmbassadorData {
  ambassador_id: string;
  name: string;
  email: string;
  community: string;
  country: string;
  totalContributions: number;
}
// Get top 10 ambassadors (public, no auth)
export const getTop10Ambassadors = async (): Promise<Top10AmbassadorData[]> => {
  const res = await axios.get(`${API_URL}/api/leaderboard/top10`);
  return res.data.data;   // <-- important
};
