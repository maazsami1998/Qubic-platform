"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticate = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const ALLOWED_ROLES = ["superadmin", "admin", "ambassador", "visitor"];
const authenticate = (req, res, next) => {
    const header = req.headers.authorization;
    if (!header || !header.startsWith("Bearer ")) {
        return res.status(401).json({ message: "Unauthorized" });
    }
    const token = header.split(" ")[1];
    const secret = process.env.JWT_SECRET;
    if (!secret) {
        console.error("JWT_SECRET not defined");
        return res.status(500).json({ message: "Server configuration error" });
    }
    try {
        const decoded = jsonwebtoken_1.default.verify(token, secret);
        const role = decoded.role;
        if (!ALLOWED_ROLES.includes(role)) {
            return res.status(403).json({ message: "Forbidden: invalid role" });
        }
        req.user = { id: decoded.id, role, email: decoded.email };
        next();
    }
    catch (err) {
        console.error("auth error:", err);
        return res.status(401).json({ message: "Invalid or expired token" });
    }
};
exports.authenticate = authenticate;
