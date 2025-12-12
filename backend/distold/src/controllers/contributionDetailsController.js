"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getMyPerformance = exports.getGrowthThisWeek = exports.getTotalContributionDetailsCount = exports.getMyContributionStats = exports.updateContributionPoints = exports.deleteContributionDetail = exports.updateContributionStatus = exports.getAdminContributions = exports.getMyContributions = exports.createContributionDetail = void 0;
const ContributionDetails_1 = __importDefault(require("../models/ContributionDetails"));
const ContributionType_1 = __importDefault(require("../models/ContributionType"));
const User_1 = __importDefault(require("../models/User"));
const mongoose_1 = __importDefault(require("mongoose"));
// Create a new contribution detail
const createContributionDetail = async (req, res) => {
    try {
        const { contribution_type_id, submission_url, date, description } = req.body;
        const ambassador_id = req.user?.id;
        if (!ambassador_id) {
            return res.status(401).json({ message: "Unauthorized" });
        }
        // Validate contribution type exists
        const contributionType = await ContributionType_1.default.findById(contribution_type_id);
        if (!contributionType) {
            return res.status(404).json({ message: "Contribution type not found" });
        }
        // Validate user is an ambassador
        const user = await User_1.default.findById(ambassador_id);
        if (!user || user.role !== "ambassador") {
            return res.status(403).json({ message: "Only ambassadors can submit contributions" });
        }
        const contributionDetail = new ContributionDetails_1.default({
            contribution_type_id,
            ambassador_id,
            submission_url,
            date: date || Date.now(),
            status: "pending",
        });
        await contributionDetail.save();
        // Populate the response with related data
        await contributionDetail.populate("contribution_type_id", "name description points");
        await contributionDetail.populate("ambassador_id", "name email");
        res.status(201).json({
            message: "Contribution submitted successfully",
            data: contributionDetail,
        });
    }
    catch (error) {
        console.error("Error creating contribution detail:", error);
        res.status(500).json({ message: "Server error", error: error.message });
    }
};
exports.createContributionDetail = createContributionDetail;
// Get contributions for logged-in ambassador
const getMyContributions = async (req, res) => {
    try {
        const user = req.user;
        if (!user)
            return res.status(401).json({ message: "Unauthorized" });
        const contributions = await ContributionDetails_1.default.find({ ambassador_id: user.id })
            .populate("contribution_type_id", "name description points")
            .populate("ambassador_id", "name email")
            .sort({ createdAt: -1 });
        res.status(200).json({
            message: "Your contributions retrieved successfully",
            count: contributions.length,
            data: contributions,
        });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error", error: error.message });
    }
};
exports.getMyContributions = getMyContributions;
// Get contributions for admin (all their ambassadors)
const getAdminContributions = async (req, res) => {
    try {
        const user = req.user;
        if (!user)
            return res.status(401).json({ message: "Unauthorized" });
        if (user.role !== "admin")
            return res.status(403).json({ message: "Only admins can access this" });
        const ambassadors = await User_1.default.find({ admin_id: user.id, role: "ambassador" });
        const ambassadorIds = ambassadors.map((amb) => amb._id);
        const contributions = await ContributionDetails_1.default.find({ ambassador_id: { $in: ambassadorIds } })
            .populate("contribution_type_id", "name description points")
            .populate("ambassador_id", "name email")
            .sort({ createdAt: -1 });
        res.status(200).json({
            message: "Admin contributions retrieved successfully",
            count: contributions.length,
            data: contributions,
        });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error", error: error.message });
    }
};
exports.getAdminContributions = getAdminContributions;
// Update contribution status (admin only)
const updateContributionStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        const user = req.user;
        if (!user)
            return res.status(401).json({ message: "Unauthorized" });
        if (!["pending", "approved", "rejected"].includes(status)) {
            return res.status(400).json({ message: "Invalid status value" });
        }
        const contribution = await ContributionDetails_1.default.findById(id);
        if (!contribution)
            return res.status(404).json({ message: "Contribution not found" });
        if (user.role === "admin") {
            const ambassador = await User_1.default.findById(contribution.ambassador_id);
            if (!ambassador || ambassador.admin_id?.toString() !== user.id) {
                return res.status(403).json({ message: "You can only update contributions from your ambassadors" });
            }
        }
        else if (user.role === "ambassador") {
            if (contribution.ambassador_id.toString() !== user.id || contribution.status !== "pending") {
                return res.status(403).json({ message: "You can only update your own pending contributions" });
            }
        }
        else {
            return res.status(403).json({ message: "Insufficient permissions" });
        }
        contribution.status = status;
        await contribution.save();
        // Populate related fields for response
        await contribution.populate("contribution_type_id", "name description points");
        await contribution.populate("ambassador_id", "name email");
        res.status(200).json({
            message: "Contribution status updated successfully",
            data: contribution,
        });
    }
    catch (error) {
        console.error("Error updating contribution status:", error);
        res.status(500).json({ message: "Server error", error: error.message });
    }
};
exports.updateContributionStatus = updateContributionStatus;
// Delete contribution detail
const deleteContributionDetail = async (req, res) => {
    try {
        const { id } = req.params;
        const user = req.user;
        if (!user) {
            return res.status(401).json({ message: "Unauthorized" });
        }
        const contribution = await ContributionDetails_1.default.findById(id);
        if (!contribution) {
            return res.status(404).json({ message: "Contribution not found" });
        }
        // Check authorization
        if (user.role === "ambassador") {
            // Ambassadors can only delete their own pending contributions
            if (contribution.ambassador_id.toString() !== user.id) {
                return res.status(403).json({ message: "You can only delete your own contributions" });
            }
            if (contribution.status !== "pending") {
                return res.status(403).json({ message: "You can only delete pending contributions" });
            }
        }
        else if (user.role === "admin") {
            // Admins can delete contributions from their ambassadors
            const ambassador = await User_1.default.findById(contribution.ambassador_id);
            if (!ambassador || ambassador.admin_id?.toString() !== user.id) {
                return res.status(403).json({ message: "You can only delete contributions from your ambassadors" });
            }
        }
        else {
            return res.status(403).json({ message: "Insufficient permissions" });
        }
        await ContributionDetails_1.default.findByIdAndDelete(id);
        res.status(200).json({
            message: "Contribution deleted successfully",
        });
    }
    catch (error) {
        console.error("Error deleting contribution detail:", error);
        res.status(500).json({ message: "Server error", error: error.message });
    }
};
exports.deleteContributionDetail = deleteContributionDetail;
const updateContributionPoints = async (req, res) => {
    try {
        const { id } = req.params;
        const { points } = req.body;
        const user = req.user;
        if (!user)
            return res.status(401).json({ message: "Unauthorized" });
        // Only admin allowed
        if (user.role !== "admin") {
            return res.status(403).json({ message: "Only admins can update points" });
        }
        // Validate points
        if (typeof points !== "number" || points < 0) {
            return res.status(400).json({ message: "Points must be a non-negative number" });
        }
        const contribution = await ContributionDetails_1.default.findById(id);
        if (!contribution) {
            return res.status(404).json({ message: "Contribution not found" });
        }
        // Check if the ambassador belongs to this admin
        const ambassador = await User_1.default.findById(contribution.ambassador_id);
        if (!ambassador || ambassador.admin_id?.toString() !== user.id) {
            return res
                .status(403)
                .json({ message: "You can only update points for your own ambassadors" });
        }
        contribution.points = points;
        await contribution.save();
        await contribution.populate("contribution_type_id", "name description points");
        await contribution.populate("ambassador_id", "name email");
        res.status(200).json({
            message: "Points updated successfully",
            data: contribution,
        });
    }
    catch (error) {
        console.error("Error updating points:", error);
        res.status(500).json({ message: "Server error", error: error.message });
    }
};
exports.updateContributionPoints = updateContributionPoints;
const getMyContributionStats = async (req, res) => {
    try {
        const user = req.user;
        if (!user)
            return res.status(401).json({ message: "Unauthorized" });
        if (user.role !== "ambassador") {
            return res.status(403).json({ message: "Only ambassadors can access this" });
        }
        const ambassadorId = user.id;
        // Calculate date ranges
        const now = new Date();
        const startOfThisWeek = new Date(now);
        startOfThisWeek.setDate(now.getDate() - now.getDay()); // Sunday
        startOfThisWeek.setHours(0, 0, 0, 0);
        const endOfThisWeek = new Date(startOfThisWeek);
        endOfThisWeek.setDate(startOfThisWeek.getDate() + 7);
        const startOfLastWeek = new Date(startOfThisWeek);
        startOfLastWeek.setDate(startOfThisWeek.getDate() - 7);
        const endOfLastWeek = new Date(startOfThisWeek);
        // 1. Total Contributions from last week
        const lastWeekContributions = await ContributionDetails_1.default.countDocuments({
            ambassador_id: ambassadorId,
            createdAt: { $gte: startOfLastWeek, $lt: endOfLastWeek },
        });
        // 2. Total Contributions this week
        const thisWeekContributions = await ContributionDetails_1.default.countDocuments({
            ambassador_id: ambassadorId,
            createdAt: { $gte: startOfThisWeek, $lt: endOfThisWeek },
        });
        // 3. Calculate rank based on total contributions
        // Get all ambassadors with their contribution counts
        const allAmbassadors = await User_1.default.find({ role: "ambassador" }).select("_id");
        const ambassadorIds = allAmbassadors.map((amb) => amb._id);
        const contributionCounts = await Promise.all(ambassadorIds.map(async (id) => {
            const count = await ContributionDetails_1.default.countDocuments({
                ambassador_id: id,
            });
            return { ambassadorId: id.toString(), count };
        }));
        // Sort by count in descending order
        contributionCounts.sort((a, b) => b.count - a.count);
        // Find rank of current ambassador
        const myRank = contributionCounts.findIndex((item) => item.ambassadorId === ambassadorId) + 1;
        const myTotalContributions = contributionCounts.find((item) => item.ambassadorId === ambassadorId)?.count || 0;
        // 4. Total points this week
        const thisWeekPoints = await ContributionDetails_1.default.aggregate([
            {
                $match: {
                    ambassador_id: new mongoose_1.default.Types.ObjectId(ambassadorId), // <-- convert to ObjectId
                    createdAt: { $gte: startOfThisWeek, $lt: endOfThisWeek },
                    status: "approved", // Only count approved contributions
                },
            },
            {
                $group: {
                    _id: null,
                    totalPoints: { $sum: "$points" },
                },
            },
        ]);
        const totalPointsThisWeek = thisWeekPoints.length > 0 ? thisWeekPoints[0].totalPoints : 0;
        res.status(200).json({
            message: "Contribution statistics retrieved successfully",
            data: {
                lastWeek: {
                    totalContributions: lastWeekContributions,
                    dateRange: {
                        start: startOfLastWeek,
                        end: endOfLastWeek,
                    },
                },
                thisWeek: {
                    totalContributions: thisWeekContributions,
                    totalPoints: totalPointsThisWeek,
                    dateRange: {
                        start: startOfThisWeek,
                        end: endOfThisWeek,
                    },
                },
                ranking: {
                    myRank,
                    totalAmbassadors: ambassadorIds.length,
                    myTotalContributions,
                },
            },
        });
    }
    catch (error) {
        console.error("Error fetching contribution stats:", error);
        res.status(500).json({ message: "Server error", error: error.message });
    }
};
exports.getMyContributionStats = getMyContributionStats;
const getTotalContributionDetailsCount = async (req, res) => {
    try {
        const total = await ContributionDetails_1.default.countDocuments();
        return res.status(200).json({
            total,
        });
    }
    catch (error) {
        console.error("Error fetching total contribution details count:", error);
        return res.status(500).json({
            message: "Server error",
            error: error.message,
        });
    }
};
exports.getTotalContributionDetailsCount = getTotalContributionDetailsCount;
const getGrowthThisWeek = async (req, res) => {
    try {
        const now = new Date();
        // Start of this week (Sunday)
        const startOfThisWeek = new Date(now);
        startOfThisWeek.setDate(now.getDate() - now.getDay());
        startOfThisWeek.setHours(0, 0, 0, 0);
        // End of this week
        const endOfThisWeek = new Date(startOfThisWeek);
        endOfThisWeek.setDate(startOfThisWeek.getDate() + 7);
        // Last week
        const startOfLastWeek = new Date(startOfThisWeek);
        startOfLastWeek.setDate(startOfThisWeek.getDate() - 7);
        const endOfLastWeek = new Date(startOfThisWeek);
        // Count contributions
        const thisWeek = await ContributionDetails_1.default.countDocuments({
            createdAt: { $gte: startOfThisWeek, $lt: endOfThisWeek },
        });
        const lastWeek = await ContributionDetails_1.default.countDocuments({
            createdAt: { $gte: startOfLastWeek, $lt: endOfLastWeek },
        });
        // Calculate growth
        const difference = thisWeek - lastWeek;
        const percentage = lastWeek === 0 ? (thisWeek > 0 ? 100 : 0) : ((difference / lastWeek) * 100).toFixed(2);
        return res.status(200).json({
            message: "Growth this week calculated successfully",
            data: {
                thisWeek,
                lastWeek,
                difference,
                growthPercentage: Number(percentage),
                dateRange: {
                    thisWeek: { start: startOfThisWeek, end: endOfThisWeek },
                    lastWeek: { start: startOfLastWeek, end: endOfLastWeek },
                },
            },
        });
    }
    catch (error) {
        console.error("Growth This Week Error:", error);
        return res.status(500).json({ message: "Server error", error: error.message });
    }
};
exports.getGrowthThisWeek = getGrowthThisWeek;
const getMyPerformance = async (req, res) => {
    try {
        const user = req.user;
        if (!user)
            return res.status(401).json({ message: "Unauthorized" });
        if (user.role !== "ambassador") {
            return res.status(403).json({ message: "Only ambassadors can access this" });
        }
        const ambassadorId = new mongoose_1.default.Types.ObjectId(user.id);
        const now = new Date();
        // Start of current month
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        // Fetch all contributions of ambassador
        const contributions = await ContributionDetails_1.default.find({
            ambassador_id: ambassadorId,
            status: "approved"
        }).sort({ createdAt: 1 });
        if (contributions.length === 0) {
            return res.status(200).json({
                message: "Performance retrieved",
                data: {
                    weeklyAverage: 0,
                    bestWeek: 0,
                    consistency: 0,
                    streak: 0,
                    monthlyProgress: {
                        current: 0,
                        target: 50,
                        percentage: 0
                    }
                }
            });
        }
        // ---- 1. WEEKLY AVERAGE POINTS ----
        const totalPoints = contributions.reduce((sum, c) => sum + (c.points || 0), 0);
        const weeksActive = Math.max(1, Math.ceil(contributions.length / 7));
        const weeklyAverage = Number((totalPoints / weeksActive).toFixed(1));
        // ---- 2. BEST WEEK ----
        const pointsByWeek = {};
        contributions.forEach((c) => {
            const date = new Date(c.createdAt);
            const weekKey = `${date.getFullYear()}-W${Math.ceil(date.getDate() / 7)}`;
            pointsByWeek[weekKey] = (pointsByWeek[weekKey] || 0) + c.points;
        });
        const bestWeek = Math.max(...Object.values(pointsByWeek), 0);
        // ---- 3. CONSISTENCY SCORE (%) ----
        const activeDays = new Set(contributions.map((c) => new Date(c.createdAt).toDateString()));
        const firstActivity = new Date(contributions[0].createdAt);
        const daysSinceStart = Math.max(1, Math.floor((now.getTime() - firstActivity.getTime()) / (1000 * 60 * 60 * 24)));
        const consistency = Number(((activeDays.size / daysSinceStart) * 100).toFixed(0));
        // ---- 4. STREAK (Days in a row with activity) ----
        let streak = 0;
        let currentDate = new Date();
        while (true) {
            const dateString = currentDate.toDateString();
            if (activeDays.has(dateString)) {
                streak++;
                currentDate.setDate(currentDate.getDate() - 1);
            }
            else
                break;
        }
        // ---- 5. Monthly Progress ----
        const thisMonth = contributions.filter((c) => new Date(c.createdAt) >= startOfMonth);
        const monthlyPoints = thisMonth.reduce((sum, c) => sum + c.points, 0);
        const target = 50;
        const percentage = Math.min(100, Math.floor((monthlyPoints / target) * 100));
        return res.status(200).json({
            message: "Performance data fetched",
            data: {
                weeklyAverage,
                bestWeek,
                consistency,
                streak,
                monthlyProgress: {
                    current: monthlyPoints,
                    target,
                    percentage
                }
            }
        });
    }
    catch (error) {
        console.error("My Performance Error:", error);
        return res.status(500).json({ message: "Server error", error: error.message });
    }
};
exports.getMyPerformance = getMyPerformance;
