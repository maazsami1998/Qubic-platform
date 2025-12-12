import { Router } from "express";
import {
  register,
  login,
  forgotPassword,
  resetPassword,
  discordAuth,
  discordCallback,
} from "../controllers/authController";
import passport from "passport";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password/:token", resetPassword);

// Discord OAuth routes
router.get("/discord", discordAuth);
router.get("/discord/callback", discordCallback);

export default router;