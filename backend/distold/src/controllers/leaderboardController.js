"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getTop10Contributors = void 0;
const User_1 = __importDefault(require("../models/User"));
const ContributionDetails_1 = __importDefault(require("../models/ContributionDetails"));
class LeaderboardController {
    // GET /api/leaderboard/top
    static async getTopContributors(req, res) {
        try {
            const ambassadorId = req.user?.id;
            if (!ambassadorId) {
                return res.status(401).json({ message: "Unauthorized" });
            }
            // Get the ambassador's document to find their admin
            const ambassador = await User_1.default.findById(ambassadorId);
            if (!ambassador) {
                return res.status(404).json({ message: "Ambassador not found" });
            }
            if (!ambassador.admin_id) {
                return res.status(400).json({ message: "Ambassador has no admin assigned" });
            }
            // Get all ambassadors under the same admin
            const ambassadors = await User_1.default.find({
                admin_id: ambassador.admin_id,
                role: "ambassador",
            }).select("_id name email community country");
            const ambassadorIds = ambassadors.map(a => a._id);
            // Aggregate contribution counts
            const contributions = await ContributionDetails_1.default.aggregate([
                { $match: { ambassador_id: { $in: ambassadorIds } } },
                { $group: { _id: "$ambassador_id", totalContributions: { $sum: 1 } } },
                { $sort: { totalContributions: -1 } },
                { $limit: 5 }
            ]);
            // Merge with ambassador info
            const topContributors = contributions.map(c => {
                const user = ambassadors.find(a => a._id.equals(c._id));
                return {
                    _id: c._id,
                    name: user?.name,
                    email: user?.email,
                    community: user?.community,
                    country: user?.country,
                    totalContributions: c.totalContributions,
                };
            });
            return res.json(topContributors);
        }
        catch (error) {
            console.error(error);
            res.status(500).json({ message: "Server error" });
        }
    }
}
exports.default = LeaderboardController;
// GET /api/leaderboard/top10
const getTop10Contributors = async (req, res) => {
    try {
        // Step 1: Aggregate top 10 ambassadors by contribution count
        const contributionStats = await ContributionDetails_1.default.aggregate([
            {
                $group: {
                    _id: "$ambassador_id",
                    totalContributions: { $sum: 1 },
                },
            },
            { $sort: { totalContributions: -1 } },
            { $limit: 10 },
        ]);
        if (contributionStats.length === 0) {
            return res.status(200).json({
                message: "No contributions found",
                data: [],
            });
        }
        // Extract ambassador IDs
        const ambassadorIds = contributionStats.map(item => item._id);
        // Step 2: Fetch ambassador details
        const ambassadors = await User_1.default.find({ _id: { $in: ambassadorIds }, role: "ambassador" }, { name: 1, email: 1, community: 1, country: 1 }).lean();
        // Step 3: Merge contribution counts with user data
        const result = contributionStats.map(stat => {
            const user = ambassadors.find(a => a._id.toString() === stat._id.toString());
            return {
                ambassador_id: stat._id,
                name: user?.name || "Unknown",
                email: user?.email || "",
                community: user?.community || "",
                country: user?.country || "",
                totalContributions: stat.totalContributions,
            };
        });
        return res.status(200).json({
            message: "Top 10 contributors retrieved successfully",
            data: result,
        });
    }
    catch (error) {
        console.error("getTop10Contributors error:", error);
        return res.status(500).json({ message: "Server error", error: error.message });
    }
};
exports.getTop10Contributors = getTop10Contributors;
