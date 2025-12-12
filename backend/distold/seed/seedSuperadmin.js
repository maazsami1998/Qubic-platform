"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
const db_1 = __importDefault(require("../src/config/db"));
const User_1 = __importDefault(require("../src/models/User"));
dotenv_1.default.config();
const seed = async () => {
    await (0, db_1.default)(process.env.MONGO_URI);
    const email = "superadmin@example.com";
    const existing = await User_1.default.findOne({ email });
    if (existing) {
        console.log("Superadmin already exists");
        process.exit(0);
    }
    const user = new User_1.default({
        name: "Super Admin",
        community: "Super Admin",
        country: "UK",
        email,
        password: "12345678",
        role: "superadmin"
    });
    await user.save();
    console.log("Superadmin created successfully");
    process.exit(0);
};
seed();
