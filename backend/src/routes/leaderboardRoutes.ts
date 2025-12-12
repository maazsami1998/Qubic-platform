import { Router } from "express";
import LeaderboardController from "../controllers/leaderboardController";
import { authenticate } from "../middlewares/authMiddleware";

const router = Router();

// Only authenticated users can access the leaderboard
router.get("/top-five", authenticate, LeaderboardController.getTopContributors);

export default router;
