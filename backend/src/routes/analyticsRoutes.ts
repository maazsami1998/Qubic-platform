import { Router } from "express";
import { getAmbassadorCount, getAdminContributionDetailsCount, getPendingContributionDetailsCount, getContributionTrends } from "../controllers/analyticsController";
import { authenticate } from "../middlewares/authMiddleware";

const router = Router();

router.get("/ambassadors-count", authenticate, getAmbassadorCount);
router.get("/contribution-details-count",authenticate,getAdminContributionDetailsCount);
router.get("/contribution-details-pending",authenticate, getPendingContributionDetailsCount);
router.get("/trends", authenticate, getContributionTrends);

export default router;
