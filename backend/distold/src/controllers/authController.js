"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.resetPassword = exports.forgotPassword = exports.login = exports.register = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const User_1 = __importDefault(require("../models/User"));
const userValidators_1 = require("../utils/userValidators");
const email_1 = require("../utils/email");
const crypto_1 = require("crypto");
// Helper to sign JWT
const signToken = (payload) => {
    const JWT_SECRET = process.env.JWT_SECRET;
    if (!JWT_SECRET)
        throw new Error("JWT_SECRET is not defined");
    let expiresIn = process.env.JWT_EXPIRES_IN || "7d";
    // Optional: convert numeric string to number
    if (/^\d+$/.test(expiresIn)) {
        expiresIn = parseInt(expiresIn, 10); // seconds
    }
    return jsonwebtoken_1.default.sign(payload, JWT_SECRET, { expiresIn });
};
// REGISTER
const register = async (req, res) => {
    try {
        const { error, value } = userValidators_1.registerSchema.validate(req.body);
        if (error)
            return res.status(400).json({ message: error.message });
        const existing = await User_1.default.findOne({ email: value.email }).exec();
        if (existing)
            return res.status(409).json({ message: "Email already exists" });
        const user = new User_1.default(value);
        await user.save();
        const token = signToken({
            id: user.id,
            role: "visitor",
            email: user.email
        });
        res.status(201).json({ user, token });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};
exports.register = register;
// LOGIN
const login = async (req, res) => {
    try {
        const { error, value } = userValidators_1.loginSchema.validate(req.body);
        if (error)
            return res.status(400).json({ message: error.message });
        const user = (await User_1.default.findOne({ email: value.email }).exec());
        if (!user)
            return res.status(401).json({ message: "Invalid credentials" });
        const valid = await user.comparePassword(value.password);
        if (!valid)
            return res.status(401).json({ message: "Invalid credentials" });
        const token = signToken({
            id: user.id,
            role: user.role,
            email: user.email
        });
        res.json({ user, token });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};
exports.login = login;
// SEND RESET LINK
const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        if (!email)
            return res.status(400).json({ message: "Email is required" });
        const user = await User_1.default.findOne({ email }).exec();
        if (!user)
            return res.status(404).json({ message: "User not found" });
        const token = (0, crypto_1.randomBytes)(32).toString("hex");
        const expires = Date.now() + 1000 * 60 * 15; // 15 minutes
        user.resetPasswordToken = token;
        user.resetPasswordExpires = new Date(expires);
        await user.save();
        const resetLink = `${process.env.FRONTEND_URL}/reset-password/${token}`;
        await (0, email_1.sendResetEmail)(email, resetLink);
        res.json({ message: "Password reset link sent" });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};
exports.forgotPassword = forgotPassword;
// RESET PASSWORD
const resetPassword = async (req, res) => {
    try {
        const { token } = req.params;
        const { password } = req.body;
        const user = await User_1.default.findOne({
            resetPasswordToken: token,
            resetPasswordExpires: { $gt: Date.now() }
        }).exec();
        if (!user) {
            return res.status(400).json({ message: "Invalid or expired link" });
        }
        user.password = password;
        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;
        await user.save();
        res.json({ message: "Password has been reset" });
    }
    catch (err) {
        res.status(500).json({ message: "Server error" });
    }
};
exports.resetPassword = resetPassword;
