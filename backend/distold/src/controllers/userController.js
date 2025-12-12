"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteUser = exports.updateUser = exports.getUser = exports.listUsers = exports.me = void 0;
const User_1 = __importDefault(require("../models/User"));
const me = async (req, res) => {
    const user = await User_1.default.findById(req.user?.id).select("-password");
    res.json(user);
};
exports.me = me;
const listUsers = async (req, res) => {
    const users = await User_1.default.find().select("-password");
    res.json(users);
};
exports.listUsers = listUsers;
const getUser = async (req, res) => {
    const user = await User_1.default.findById(req.params.id).select("-password");
    if (!user)
        return res.status(404).json({ message: "User not found" });
    res.json(user);
};
exports.getUser = getUser;
const updateUser = async (req, res) => {
    const { id } = req.params;
    const updates = req.body;
    const updated = await User_1.default.findByIdAndUpdate(id, updates, { new: true }).select("-password");
    res.json(updated);
};
exports.updateUser = updateUser;
const deleteUser = async (req, res) => {
    const { id } = req.params;
    await User_1.default.findByIdAndDelete(id);
    res.json({ message: "User deleted" });
};
exports.deleteUser = deleteUser;
