"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteAdmin = exports.updateAdmin = exports.getAdminList = exports.createAdmin = void 0;
const User_1 = __importDefault(require("../models/User"));
const createAdmin = async (req, res) => {
    try {
        // Ensure requester is authenticated and is superadmin
        const requester = req.user;
        if (!requester)
            return res.status(401).json({ message: "Unauthorized" });
        if (requester.role !== "admin") {
            return res.status(403).json({ message: "Access denied. Only superadmins can create admins." });
        }
        const { name, community, country, email, password } = req.body;
        // Basic validation
        if (!name || !community || !country || !email || !password) {
            return res.status(400).json({ message: "name, community, country, email and password are required." });
        }
        // Prevent creating higher role or wrong role in body
        // we force role to "admin" regardless of request body
        const existing = await User_1.default.findOne({ email }).exec();
        if (existing) {
            return res.status(409).json({ message: "User with this email already exists." });
        }
        const newAdmin = new User_1.default({
            name,
            community,
            country,
            email,
            password,
            role: "admin"
        });
        await newAdmin.save();
        // Return minimal, safe user info
        const safeUser = {
            id: newAdmin.id,
            name: newAdmin.name,
            email: newAdmin.email,
            role: newAdmin.role,
            community: newAdmin.community,
            country: newAdmin.country,
            createdAt: newAdmin.createdAt
        };
        return res.status(201).json({ message: "Admin created successfully.", user: safeUser });
    }
    catch (err) {
        console.error("createAdmin error:", err);
        return res.status(500).json({ message: "Server error" });
    }
};
exports.createAdmin = createAdmin;
const getAdminList = async (req, res) => {
    try {
        // Ensure requester exists and is superadmin
        const requester = req.user;
        if (!requester)
            return res.status(401).json({ message: "Unauthorized" });
        if (requester.role !== "admin")
            return res.status(403).json({ message: "Forbidden" });
        // Query params
        const page = Math.max(1, Number(req.query.page) || 1);
        const limit = Math.max(1, Math.min(100, Number(req.query.limit) || 20));
        const skip = (page - 1) * limit;
        const search = req.query.search?.trim() || "";
        const community = req.query.community?.trim() || "";
        const sortBy = req.query.sortBy || "createdAt";
        const sortOrder = req.query.sortOrder === "asc" ? 1 : -1;
        // Build filter
        const filter = { role: "admin" };
        if (search) {
            const re = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
            filter.$or = [{ name: re }, { email: re }];
        }
        if (community)
            filter.community = community;
        // Count + find
        const [total, admins] = await Promise.all([
            User_1.default.countDocuments(filter),
            User_1.default.find(filter)
                .select("-password -__v")
                .sort({ [sortBy]: sortOrder })
                .skip(skip)
                .limit(limit)
                .lean()
        ]);
        const totalPages = Math.ceil(total / limit);
        return res.status(200).json({
            meta: {
                total,
                page,
                limit,
                totalPages,
            },
            data: admins.map((admin) => ({
                id: admin._id,
                name: admin.name,
                email: admin.email,
                role: admin.role,
                community: admin.community,
                country: admin.country,
            })),
        });
    }
    catch (err) {
        console.error("getAdminList error:", err);
        return res.status(500).json({ message: "Server error" });
    }
};
exports.getAdminList = getAdminList;
const updateAdmin = async (req, res) => {
    try {
        const requester = req.user;
        if (!requester)
            return res.status(401).json({ message: "Unauthorized" });
        if (requester.role !== "admin")
            return res.status(403).json({ message: "Forbidden" });
        const { id } = req.params;
        const { name, community, country, email, password } = req.body;
        const admin = await User_1.default.findOne({ _id: id, role: "admin" });
        if (!admin) {
            return res.status(404).json({ message: "Admin not found" });
        }
        if (email && email !== admin.email) {
            const existing = await User_1.default.findOne({ email });
            if (existing) {
                return res.status(409).json({ message: "Email already in use" });
            }
            admin.email = email;
        }
        if (name)
            admin.name = name;
        if (community)
            admin.community = community;
        if (country)
            admin.country = country;
        if (password)
            admin.password = password; // hash handled by model pre-save hook
        await admin.save();
        const safeUser = {
            id: admin.id,
            name: admin.name,
            email: admin.email,
            community: admin.community,
            country: admin.country,
            role: admin.role,
            updatedAt: admin.createdAt,
        };
        return res.status(200).json({
            message: "Admin updated successfully",
            user: safeUser,
        });
    }
    catch (err) {
        console.error("updateAdmin error:", err);
        return res.status(500).json({ message: "Server error" });
    }
};
exports.updateAdmin = updateAdmin;
const deleteAdmin = async (req, res) => {
    try {
        const requester = req.user;
        if (!requester)
            return res.status(401).json({ message: "Unauthorized" });
        if (requester.role !== "admin")
            return res.status(403).json({ message: "Access denied" });
        const { id } = req.params;
        const deleted = await User_1.default.findOneAndDelete({ _id: id, role: "admin" });
        if (!deleted) {
            return res.status(404).json({ message: "Admin not found" });
        }
        return res.status(200).json({ message: "Admin deleted successfully" });
    }
    catch (err) {
        console.error("deleteAdmin error:", err);
        return res.status(500).json({ message: "Server error", error: String(err) });
    }
};
exports.deleteAdmin = deleteAdmin;
