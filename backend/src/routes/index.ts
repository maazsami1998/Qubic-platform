import { Router } from "express";
import authRoutes from "./authRoutes";
import userRoutes from "./userRoutes";
import superadminRoutes from "./superadminRoutes";
import ambassadorRoutes from "./ambassadorRoutes";
import contributionTypeRoutes from "./contributionTypeRoutes";
import contributionDetailsRoutes from "./contributionDetailsRoutes";
import helpRoutes from "./helpRoutes";
import analytics from "./analyticsRoutes";
import leaderboardRoutes from "./leaderboardRoutes";
import { getTop10Contributors } from "../controllers/leaderboardController";
import { authenticate } from "../middlewares/authMiddleware";

const router = Router();

router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/superadmin", superadminRoutes);
router.use("/ambassador", ambassadorRoutes);
router.use("/contribution", contributionTypeRoutes);
router.use("/submit", contributionDetailsRoutes);
router.use("/help", helpRoutes);
router.use("/analytics", analytics);
router.use("/my-leaderboard", leaderboardRoutes);
router.get("/leaderboard/top10", getTop10Contributors);

export default router;
