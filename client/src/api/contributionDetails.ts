import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

// Contribution submission type
export interface ContributionDetails {
  _id: string;
  contribution_type_id: any;
  ambassador_id: any;
  submission_url: string;
  date: string;
  status: "pending" | "approved" | "rejected";
  points?: number;
  rejection_reason?: string; // NEW FIELD
}

// Contribution Stats type
export interface ContributionStats {
  lastWeek: {
    totalContributions: number;
    dateRange: {
      start: string;
      end: string;
    };
  };
  thisWeek: {
    totalContributions: number;
    totalPoints: number;
    dateRange: {
      start: string;
      end: string;
    };
  };
  ranking: {
    myRank: number;
    totalAmbassadors: number;
    myTotalContributions: number;
  };
}

// Get all contributions (admin)
export const getAllContributions = async (): Promise<ContributionDetails[]> => {
  const token = localStorage.getItem("token");
  const res = await axios.get(`${API_URL}/api/submit/admin/contribution-details`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data.data;
};

// Get contributions of logged-in ambassador
export const getMyContributions = async (): Promise<ContributionDetails[]> => {
  const token = localStorage.getItem("token");
  const res = await axios.get(`${API_URL}/api/submit/contribution-details`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data.data;
};

// Get contribution statistics for logged-in ambassador
export const getMyContributionStats = async (): Promise<ContributionStats> => {
  try {
    const token = localStorage.getItem("token");
    
    if (!token) {
      throw new Error("No authentication token found");
    }
    
    console.log("Fetching stats from:", `${API_URL}/api/submit/contribution-details/stats`);
    console.log("Token:", token ? "Present" : "Missing");
    
    const res = await axios.get(`${API_URL}/api/submit/contribution-details/stats`, {
      headers: { 
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
    });
    
    console.log("Stats response:", res.data);
    return res.data.data;
  } catch (error: any) {
    console.error("Error fetching stats:", error.response?.data || error.message);
    throw error;
  }
};

// Create new contribution (ambassador)
export const createContribution = async (contribution_type_id: string, submission_url: string, description?: string) => {
  const token = localStorage.getItem("token");
  const res = await axios.post(
    `${API_URL}/api/submit/contribution-details`,
    { contribution_type_id, submission_url, description },
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return res.data.data;
};

// Update status (admin)
export const updateContributionStatus = async (
  id: string, 
  status: "pending" | "approved" | "rejected",
  rejection_reason?: string // NEW PARAMETER
) => {
  const token = localStorage.getItem("token");
  const res = await axios.put(
    `${API_URL}/api/submit/contribution-details/${id}/status`,
    { status, rejection_reason }, // INCLUDE rejection_reason
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return res.data.data;
};

// Delete contribution (ambassador)
export const deleteContribution = async (id: string) => {
  const token = localStorage.getItem("token");
  const res = await axios.delete(`${API_URL}/api/submit/contribution-details/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data.message;
};

// Update contribution points (admin)
export const updateContributionPoints = async (id: string, points: number) => {
  const token = localStorage.getItem("token");
  const res = await axios.put(
    `${API_URL}/api/submit/contribution-details/${id}/points`,
    { points },
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return res.data.data;
};

// Get total contribution details count
export const getTotalContributionDetailsCount = async (): Promise<number> => {
  const res = await axios.get(`${API_URL}/api/submit/contribution-details/contribution-details-count`);
  return res.data.total;
};

// Get growth this week
export const getGrowthThisWeek = async () => {
  const res = await axios.get(`${API_URL}/api/submit/contribution-details/growth-this-week`);
  return res.data.data; // thisWeek, lastWeek, difference, growthPercentage
};

// Get performance analytics (weekly avg, best week, consistency, streak)
export const getMyPerformanceAnalytics = async () => {
  const token = localStorage.getItem("token");

  const res = await axios.get(`${API_URL}/api/submit/contribution-details/get-my-performance`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  return res.data.data; 
  // expected:
  // {
  //   weeklyAverage: number,
  //   bestWeek: number,
  //   consistencyScore: number,
  //   streak: number
  // }
};
