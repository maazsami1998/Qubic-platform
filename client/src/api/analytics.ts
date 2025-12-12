import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const getToken = () => localStorage.getItem("token");

// Total ContributionDetails
export const getTotalContributions = async () => {
  const res = await axios.get(`${API_URL}/api/analytics/contribution-details-count`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  });

  return res.data.totalContributionDetails;
};

// Total Ambassadors
export const getTotalAmbassadors = async () => {
  const res = await axios.get(`${API_URL}/api/analytics/ambassadors-count`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  });

  return res.data.totalAmbassadors;
};

// Pending Contributions
export const getPendingContributions = async () => {
  const res = await axios.get(`${API_URL}/api/analytics/contribution-details-pending`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  });

  return res.data.totalPending;
};

// Contribution Trends
export const getContributionTrendsApi = async () => {
  const res = await axios.get(`${API_URL}/api/analytics/trends`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  });

  return res.data.trends;
};
