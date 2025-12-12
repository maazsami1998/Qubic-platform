import { Router } from "express";
import { authenticate } from "../middlewares/authMiddleware";
import {
  createHelp,
  getHelpRequests,
  getMyHelpRequests,
} from "../controllers/helpController";

const router = Router();

router.post("/", authenticate, createHelp);         // submit request
router.get("/", authenticate, getHelpRequests);     // admin get all
router.get("/my", authenticate, getMyHelpRequests); // user get own

export default router;
