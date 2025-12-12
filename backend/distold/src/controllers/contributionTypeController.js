"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getNotifications = exports.getContributionTypesAdminWise = exports.deleteContributionType = exports.updateContributionType = exports.getContributionTypes = exports.createContributionType = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const ContributionType_1 = __importDefault(require("../models/ContributionType"));
const User_1 = __importDefault(require("../models/User"));
const Notification_1 = __importDefault(require("../models/Notification"));
// Create Contribution Type
const createContributionType = async (req, res) => {
    try {
        const requester = req.user;
        if (!requester)
            return res.status(401).json({ message: "Unauthorized" });
        if (requester.role !== "admin") {
            return res.status(403).json({ message: "Only admins can create contribution types." });
        }
        const { name, description } = req.body;
        if (!name || !description) {
            return res.status(400).json({ message: "Name and description are required." });
        }
        const newType = new ContributionType_1.default({
            name,
            description,
            admin_id: new mongoose_1.default.Types.ObjectId(requester.id),
        });
        await newType.save();
        // -------------------------
        // Notify ambassadors of this admin
        // -------------------------
        const ambassadors = await User_1.default.find({ admin_id: requester.id, role: "ambassador" });
        const notifications = ambassadors.map((amb) => ({
            user_id: amb._id,
            title: "New Contribution Type Added",
            message: `A new contribution type "${name}" has been added by Community lead.`,
        }));
        if (notifications.length > 0) {
            await Notification_1.default.insertMany(notifications);
        }
        return res.status(201).json({
            message: "Contribution type created successfully.",
            data: {
                id: newType._id,
                name: newType.name,
                description: newType.description,
                admin_id: newType.admin_id,
                createdAt: newType.createdAt,
            },
        });
    }
    catch (err) {
        console.error("createContributionType error:", err);
        return res.status(500).json({ message: "Server error" });
    }
};
exports.createContributionType = createContributionType;
// Get all contribution types (with pagination)
const getContributionTypes = async (req, res) => {
    try {
        const requester = req.user;
        if (!requester)
            return res.status(401).json({ message: "Unauthorized" });
        const page = Math.max(1, Number(req.query.page) || 1);
        const limit = Math.max(1, Math.min(100, Number(req.query.limit) || 20));
        const skip = (page - 1) * limit;
        const search = req.query.search?.trim() || "";
        const filter = {};
        if (search) {
            const re = new RegExp(search, "i");
            filter.name = re;
        }
        // ✅ Filter by current admin (optional)
        if (requester.role === "admin") {
            filter.admin_id = new mongoose_1.default.Types.ObjectId(requester.id);
        }
        const [total, types] = await Promise.all([
            ContributionType_1.default.countDocuments(filter),
            ContributionType_1.default.find(filter)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),
        ]);
        const totalPages = Math.ceil(total / limit);
        return res.status(200).json({
            meta: { total, page, limit, totalPages },
            data: types.map((t) => ({
                id: t._id,
                name: t.name,
                description: t.description,
                admin_id: t.admin_id,
                createdAt: t.createdAt,
            })),
        });
    }
    catch (err) {
        console.error("getContributionTypes error:", err);
        return res.status(500).json({ message: "Server error" });
    }
};
exports.getContributionTypes = getContributionTypes;
// Update Contribution Type
const updateContributionType = async (req, res) => {
    try {
        const requester = req.user;
        if (!requester)
            return res.status(401).json({ message: "Unauthorized" });
        if (requester.role !== "admin")
            return res.status(403).json({ message: "Only admins can update contribution types." });
        const { id } = req.params;
        const { name, description } = req.body;
        const contributionType = await ContributionType_1.default.findOne({
            _id: id,
            admin_id: requester.id, // ✅ Restrict editing to the admin who created it
        });
        if (!contributionType)
            return res.status(404).json({ message: "Contribution type not found or not owned by you." });
        if (name)
            contributionType.name = name;
        if (description)
            contributionType.description = description;
        await contributionType.save();
        return res.status(200).json({
            message: "Contribution type updated successfully.",
            data: contributionType,
        });
    }
    catch (err) {
        console.error("updateContributionType error:", err);
        return res.status(500).json({ message: "Server error" });
    }
};
exports.updateContributionType = updateContributionType;
// Delete Contribution Type
const deleteContributionType = async (req, res) => {
    try {
        const requester = req.user;
        if (!requester)
            return res.status(401).json({ message: "Unauthorized" });
        if (requester.role !== "admin")
            return res.status(403).json({ message: "Only admins can delete contribution types." });
        const { id } = req.params;
        const deleted = await ContributionType_1.default.findOneAndDelete({
            _id: id,
            admin_id: requester.id, // ✅ Only delete if created by this admin
        });
        if (!deleted)
            return res.status(404).json({ message: "Contribution type not found or not owned by you." });
        return res.status(200).json({ message: "Contribution type deleted successfully." });
    }
    catch (err) {
        console.error("deleteContributionType error:", err);
        return res.status(500).json({ message: "Server error" });
    }
};
exports.deleteContributionType = deleteContributionType;
// Get contribution types by admin (for Ambassadors)
const getContributionTypesAdminWise = async (req, res) => {
    try {
        const requester = req.user;
        if (!requester)
            return res.status(401).json({ message: "Unauthorized" });
        // Only allow if the user is an ambassador
        if (requester.role !== "ambassador") {
            return res.status(403).json({ message: "Only ambassadors can access this endpoint." });
        }
        const { adminId } = req.query;
        if (!adminId) {
            return res.status(400).json({ message: "Admin ID is required." });
        }
        const page = Math.max(1, Number(req.query.page) || 1);
        const limit = Math.max(1, Math.min(100, Number(req.query.limit) || 20));
        const skip = (page - 1) * limit;
        const filter = { admin_id: new mongoose_1.default.Types.ObjectId(adminId) };
        const [total, types] = await Promise.all([
            ContributionType_1.default.countDocuments(filter),
            ContributionType_1.default.find(filter)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),
        ]);
        const totalPages = Math.ceil(total / limit);
        return res.status(200).json({
            meta: { total, page, limit, totalPages },
            data: types.map((t) => ({
                id: t._id,
                name: t.name,
                description: t.description,
                admin_id: t.admin_id,
                createdAt: t.createdAt,
            })),
        });
    }
    catch (err) {
        console.error("getContributionTypesAdminWise error:", err);
        return res.status(500).json({ message: "Server error" });
    }
};
exports.getContributionTypesAdminWise = getContributionTypesAdminWise;
const getNotifications = async (req, res) => {
    try {
        const user = req.user;
        if (!user)
            return res.status(401).json({ message: "Unauthorized" });
        const notifications = await Notification_1.default.find({ user_id: user.id })
            .sort({ createdAt: -1 })
            .lean();
        return res.status(200).json({ data: notifications });
    }
    catch (err) {
        console.error("getNotifications error:", err);
        return res.status(500).json({ message: "Server error" });
    }
};
exports.getNotifications = getNotifications;
