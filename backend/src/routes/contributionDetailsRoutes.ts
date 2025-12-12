import { Router } from "express";
import {
  createContributionDetail,
  getMyContributions,
  getAdminContributions,
  updateContributionStatus,
  deleteContributionDetail,
  updateContributionPoints,
  getMyContributionStats,
  getTotalContributionDetailsCount,
  getGrowthThisWeek,
  getMyPerformance,
} from "../controllers/contributionDetailsController";
import { authenticate } from "../middlewares/authMiddleware";

const router = Router();

router.post("/contribution-details", authenticate, createContributionDetail);
router.get("/contribution-details", authenticate, getMyContributions);
router.get("/admin/contribution-details", authenticate, getAdminContributions);
router.put("/contribution-details/:id/status", authenticate, updateContributionStatus);
router.delete("/contribution-details/:id", authenticate, deleteContributionDetail);
router.put("/contribution-details/:id/points", authenticate, updateContributionPoints);
router.get("/contribution-details/stats", authenticate, getMyContributionStats);
router.get("/contribution-details/contribution-details-count", getTotalContributionDetailsCount);
router.get("/contribution-details/growth-this-week", getGrowthThisWeek);
router.get("/contribution-details/get-my-performance", authenticate, getMyPerformance);

export default router;
