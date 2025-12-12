"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getTotalAmbassadorCount = exports.deleteAmbassador = exports.updateAmbassador = exports.getAmbassadorList = exports.createAmbassador = void 0;
const User_1 = __importDefault(require("../models/User"));
const mongoose_1 = __importDefault(require("mongoose"));
// Create Ambassador
const createAmbassador = async (req, res) => {
    try {
        const requester = req.user;
        if (!requester)
            return res.status(401).json({ message: "Unauthorized" });
        if (requester.role !== "admin") {
            return res.status(403).json({ message: "Only admins can create ambassadors." });
        }
        const { name, community, country, email, password } = req.body;
        if (!name || !community || !country || !email || !password) {
            return res.status(400).json({ message: "All fields are required." });
        }
        const existing = await User_1.default.findOne({ email }).exec();
        if (existing)
            return res.status(409).json({ message: "User with this email already exists." });
        const newAmbassador = new User_1.default({
            name,
            community,
            country,
            email,
            password,
            role: "ambassador",
            admin_id: new mongoose_1.default.Types.ObjectId(requester.id),
        });
        await newAmbassador.save();
        const safeUser = {
            id: newAmbassador.id,
            name: newAmbassador.name,
            email: newAmbassador.email,
            role: newAmbassador.role,
            community: newAmbassador.community,
            country: newAmbassador.country,
            admin_id: newAmbassador.admin_id,
            createdAt: newAmbassador.createdAt,
        };
        return res.status(201).json({ message: "Ambassador created successfully.", user: safeUser });
    }
    catch (err) {
        console.error("createAmbassador error:", err);
        return res.status(500).json({ message: "Server error" });
    }
};
exports.createAmbassador = createAmbassador;
// Get list of ambassadors
const getAmbassadorList = async (req, res) => {
    try {
        const requester = req.user;
        if (!requester)
            return res.status(401).json({ message: "Unauthorized" });
        if (requester.role !== "admin")
            return res.status(403).json({ message: "Forbidden" });
        const page = Math.max(1, Number(req.query.page) || 1);
        const limit = Math.max(1, Math.min(100, Number(req.query.limit) || 20));
        const skip = (page - 1) * limit;
        const search = req.query.search?.trim() || "";
        const community = req.query.community?.trim() || "";
        const sortBy = req.query.sortBy || "createdAt";
        const sortOrder = req.query.sortOrder === "asc" ? 1 : -1;
        // 🔹 Filter ambassadors by the current admin’s id
        const filter = {
            role: "ambassador",
            admin_id: new mongoose_1.default.Types.ObjectId(requester.id)
        };
        if (search) {
            const re = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
            filter.$or = [{ name: re }, { email: re }];
        }
        if (community)
            filter.community = community;
        const [total, ambassadors] = await Promise.all([
            User_1.default.countDocuments(filter),
            User_1.default.find(filter)
                .select("-password -__v")
                .sort({ [sortBy]: sortOrder })
                .skip(skip)
                .limit(limit)
                .lean(),
        ]);
        const totalPages = Math.ceil(total / limit);
        return res.status(200).json({
            meta: { total, page, limit, totalPages },
            data: ambassadors.map((a) => ({
                id: a._id,
                name: a.name,
                email: a.email,
                role: a.role,
                community: a.community,
                country: a.country,
                admin_id: a.admin_id,
            })),
        });
    }
    catch (err) {
        console.error("getAmbassadorList error:", err);
        return res.status(500).json({ message: "Server error" });
    }
};
exports.getAmbassadorList = getAmbassadorList;
// Update ambassador
const updateAmbassador = async (req, res) => {
    try {
        const requester = req.user;
        if (!requester)
            return res.status(401).json({ message: "Unauthorized" });
        if (requester.role !== "admin")
            return res.status(403).json({ message: "Forbidden" });
        const { id } = req.params;
        const { name, community, country, email, password } = req.body;
        const ambassador = await User_1.default.findOne({ _id: id, role: "ambassador" });
        if (!ambassador)
            return res.status(404).json({ message: "Ambassador not found" });
        if (email && email !== ambassador.email) {
            const existing = await User_1.default.findOne({ email });
            if (existing)
                return res.status(409).json({ message: "Email already in use" });
            ambassador.email = email;
        }
        if (name)
            ambassador.name = name;
        if (community)
            ambassador.community = community;
        if (country)
            ambassador.country = country;
        if (password)
            ambassador.password = password;
        await ambassador.save();
        const safeUser = {
            id: ambassador.id,
            name: ambassador.name,
            email: ambassador.email,
            community: ambassador.community,
            country: ambassador.country,
            role: ambassador.role,
            updatedAt: ambassador.createdAt,
        };
        return res.status(200).json({ message: "Ambassador updated successfully", user: safeUser });
    }
    catch (err) {
        console.error("updateAmbassador error:", err);
        return res.status(500).json({ message: "Server error" });
    }
};
exports.updateAmbassador = updateAmbassador;
// Delete ambassador
const deleteAmbassador = async (req, res) => {
    try {
        const requester = req.user;
        if (!requester)
            return res.status(401).json({ message: "Unauthorized" });
        if (requester.role !== "admin")
            return res.status(403).json({ message: "Access denied" });
        const { id } = req.params;
        const deleted = await User_1.default.findOneAndDelete({ _id: id, role: "ambassador" });
        if (!deleted)
            return res.status(404).json({ message: "Ambassador not found" });
        return res.status(200).json({ message: "Ambassador deleted successfully" });
    }
    catch (err) {
        console.error("deleteAmbassador error:", err);
        return res.status(500).json({ message: "Server error", error: String(err) });
    }
};
exports.deleteAmbassador = deleteAmbassador;
// Get total ambassadors count
const getTotalAmbassadorCount = async (req, res) => {
    try {
        const total = await User_1.default.countDocuments({
            role: "ambassador",
        });
        return res.status(200).json({ total });
    }
    catch (err) {
        console.error("getTotalAmbassadorCount error:", err);
        return res.status(500).json({ message: "Server error" });
    }
};
exports.getTotalAmbassadorCount = getTotalAmbassadorCount;
