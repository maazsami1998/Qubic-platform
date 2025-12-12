"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const leaderboardController_1 = __importDefault(require("../controllers/leaderboardController"));
const authMiddleware_1 = require("../middlewares/authMiddleware");
const router = (0, express_1.Router)();
// Only authenticated users can access the leaderboard
router.get("/top-five", authMiddleware_1.authenticate, leaderboardController_1.default.getTopContributors);
exports.default = router;
