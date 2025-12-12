import { Request, Response } from "express";
import User from "../models/User";
import ContributionType from "../models/ContributionType";
import ContributionDetails from "../models/ContributionDetails";

export const getAmbassadorCount = async (req: Request, res: Response) => {
  try {
    const adminId = req.user?.id;

    if (!adminId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    // Count ambassadors where `admin_id` matches the admin
    const totalAmbassadors = await User.countDocuments({
      role: "ambassador",
      admin_id: adminId
    });

    return res.status(200).json({
      success: true,
      totalAmbassadors
    });
  } catch (error) {
    console.error("Analytics Error:", error);
    return res.status(500).json({ message: "Server Error" });
  }
};

export const getAdminContributionDetailsCount = async (req: Request, res: Response) => {
  try {
    const adminId = req.user?.id;
    if (!adminId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    // Step 1: Find all ContributionType IDs created by this admin
    const types = await ContributionType.find({ admin_id: adminId }).select("_id");

    const typeIds = types.map(t => t._id);

    // Step 2: Count ContributionDetails linked to those types
    const totalContributionDetails = await ContributionDetails.countDocuments({
      contribution_type_id: { $in: typeIds }
    });

    return res.status(200).json({
      success: true,
      totalContributionDetails
    });
  } catch (error) {
    console.error("Analytics Error:", error);
    return res.status(500).json({ message: "Server Error" });
  }
};

export const getPendingContributionDetailsCount = async (req: Request, res: Response) => {
  try {
    const adminId = req.user?.id;
    if (!adminId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    // Step 1: Get all ContributionTypes created by this admin
    const types = await ContributionType.find({ admin_id: adminId }).select("_id");
    const typeIds = types.map(t => t._id);

    // Step 2: Count pending ContributionDetails
    const totalPending = await ContributionDetails.countDocuments({
      contribution_type_id: { $in: typeIds },
      status: "pending"
    });

    return res.status(200).json({
      success: true,
      totalPending
    });
  } catch (error) {
    console.error("Analytics Error:", error);
    return res.status(500).json({ message: "Server Error" });
  }
};

export const getContributionTrends = async (req: Request, res: Response) => {
  try {
    const adminId = req.user?.id;
    if (!adminId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    // Step 1: Fetch all contribution types created by this admin
    const types = await ContributionType.find({ admin_id: adminId }).select("_id");
    const typeIds = types.map(t => t._id);

    // Step 2: Group contribution details by month
    const trends = await ContributionDetails.aggregate([
      {
        $match: {
          contribution_type_id: { $in: typeIds }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" }
          },
          total: { $sum: 1 },
          approved: {
            $sum: { $cond: [{ $eq: ["$status", "approved"] }, 1, 0] }
          },
          pending: {
            $sum: { $cond: [{ $eq: ["$status", "pending"] }, 1, 0] }
          },
          rejected: {
            $sum: { $cond: [{ $eq: ["$status", "rejected"] }, 1, 0] }
          }
        }
      },
      {
        $sort: { "_id.year": 1, "_id.month": 1 }
      }
    ]);

    return res.status(200).json({ success: true, trends });
  } catch (error) {
    console.error("Trends API Error:", error);
    return res.status(500).json({ message: "Server Error" });
  }
};