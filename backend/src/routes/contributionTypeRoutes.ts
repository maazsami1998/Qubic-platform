import { Router } from "express";
import {
  createContributionType,
  getContributionTypes,
  updateContributionType,
  deleteContributionType,
  getContributionTypesAdminWise,
  getNotifications,
  markNotificationsAsRead,
} from "../controllers/contributionTypeController";
import { authenticate } from "../middlewares/authMiddleware";

const router = Router();

router.post("/contribution-type", authenticate, createContributionType);
router.get("/contribution-types", authenticate, getContributionTypes);
router.put("/contribution-type/:id", authenticate, updateContributionType);
router.delete("/contribution-type/:id", authenticate, deleteContributionType);
router.get("/contribution-types/admin-wise", authenticate, getContributionTypesAdminWise);
router.post("/get-notifications", authenticate, getNotifications);
router.post("/mark-notifications-read", authenticate , markNotificationsAsRead);


export default router;
