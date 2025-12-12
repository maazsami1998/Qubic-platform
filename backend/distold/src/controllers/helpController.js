"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getMyHelpRequests = exports.getHelpRequests = exports.createHelp = void 0;
const Help_1 = __importDefault(require("../models/Help"));
const User_1 = __importDefault(require("../models/User"));
// CREATE HELP REQUEST
const createHelp = async (req, res) => {
    try {
        const { name, email, description } = req.body;
        if (!name || !email || !description) {
            return res.status(400).json({ message: "All fields are required" });
        }
        const help = await Help_1.default.create({
            name,
            email,
            description,
            user_id: req.user.id,
        });
        res.status(201).json({
            message: "Help request submitted",
            help,
        });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};
exports.createHelp = createHelp;
// GET ALL HELP REQUESTS (ADMIN / SUPERADMIN)
const getHelpRequests = async (req, res) => {
    try {
        const loggedInUser = req.user; // { id, role }
        let filter = {};
        // If admin → fetch only help requests of ambassadors under this admin
        if (loggedInUser.role === "admin") {
            // Find ambassadors that belong to this admin
            const ambassadors = await User_1.default.find({ admin_id: loggedInUser.id }).select("_id");
            const ambassadorIds = ambassadors.map(a => a._id);
            filter = { user_id: { $in: ambassadorIds } };
        }
        // Superadmin sees all
        // Visitor or ambassador should NOT access this API (middleware should block them)
        const helps = await Help_1.default.find(filter)
            .populate("user_id", "name email role admin_id");
        res.json({
            message: "Help requests fetched",
            helps,
        });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};
exports.getHelpRequests = getHelpRequests;
// GET HELP REQUESTS BY LOGGED IN USER
const getMyHelpRequests = async (req, res) => {
    try {
        const helps = await Help_1.default.find({ user_id: req.user.id });
        res.json({
            message: "User help requests fetched",
            helps,
        });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};
exports.getMyHelpRequests = getMyHelpRequests;
