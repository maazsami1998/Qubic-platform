import { Router } from "express";
import {
  createAdmin,
  getAdminList,
  updateAdmin,
  deleteAdmin,
} from "../controllers/superadminController";
import { authenticate } from "../middlewares/authMiddleware";

const router = Router();

router.post("/admin", authenticate, createAdmin);
router.get("/admins", authenticate, getAdminList);
router.put("/admin/:id", authenticate, updateAdmin);
router.delete("/admin/:id", authenticate, deleteAdmin);

export default router;