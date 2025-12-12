import { Router } from "express";
import {
  createAmbassador,
  getAmbassadorList,
  updateAmbassador,
  deleteAmbassador,
  getTotalAmbassadorCount,
} from "../controllers/ambassadorController";
import { authenticate } from "../middlewares/authMiddleware";

const router = Router();

router.post("/ambassador", authenticate, createAmbassador);
router.get("/ambassadors", authenticate, getAmbassadorList);
router.put("/ambassador/:id", authenticate, updateAmbassador);
router.delete("/ambassador/:id", authenticate, deleteAmbassador);
router.get("/ambassador/ambassador-count", getTotalAmbassadorCount);

export default router;
