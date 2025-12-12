import { Request, Response, NextFunction } from "express";
import jwt, { SignOptions } from "jsonwebtoken";
import User, { IUser, Role } from "../models/User";
import { sendResetEmail } from "../utils/email"; // Assumed utility
import { randomBytes } from "crypto";
import passport from "../config/passport";

// JWT payload type
interface JwtPayload {
  id: string;
  role: Role;
  email: string;
}

// Helper to sign JWT
const signToken = (payload: JwtPayload): string => {
  const JWT_SECRET = process.env.JWT_SECRET;
  if (!JWT_SECRET) throw new Error("JWT_SECRET is not defined");

  let expiresIn: string | number = process.env.JWT_EXPIRES_IN || "7d";

  // Optional: convert numeric string to number
  if (/^\d+$/.test(expiresIn)) {
    expiresIn = parseInt(expiresIn, 10); // seconds
  }

  return jwt.sign(payload, JWT_SECRET, { expiresIn } as SignOptions);
};

// REGISTER (assuming registerSchema validation is done)
export const register = async (req: Request, res: Response) => {
  try {
    // const { error, value } = registerSchema.validate(req.body); 
    // if (error) return res.status(400).json({ message: error.message });
    const value = req.body; // Mocked validation result

    const existing = await User.findOne({ email: value.email }).exec();
    if (existing) return res.status(409).json({ message: "Email already exists" });

    const user = new User(value);
    await user.save();

    const token = signToken({
      id: user.id,
      role: "visitor",
      email: user.email
    });

    res.status(201).json({ user, token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// LOGIN (assuming loginSchema validation is done)
export const login = async (req: Request, res: Response) => {
  try {
    // const { error, value } = loginSchema.validate(req.body);
    // if (error) return res.status(400).json({ message: error.message });
    const value = req.body; // Mocked validation result

    const user = (await User.findOne({ email: value.email }).exec()) as IUser | null;
    if (!user) return res.status(401).json({ message: "Invalid credentials" });

    const valid = await user.comparePassword(value.password);
    if (!valid) return res.status(401).json({ message: "Invalid credentials" });

    const token = signToken({
      id: user.id!,
      role: user.role as Role,
      email: user.email
    });

    res.json({ user, token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};


// SEND RESET LINK
export const forgotPassword = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: "Email is required" });

    const user = await User.findOne({ email }).exec();
    if (!user) return res.status(404).json({ message: "User not found" });

    const token = randomBytes(32).toString("hex");
    const expires = Date.now() + 1000 * 60 * 15; // 15 minutes

    user.resetPasswordToken = token;
    user.resetPasswordExpires = new Date(expires);
    await user.save();

    const resetLink = `${process.env.FRONTEND_URL}/reset-password/${token}`;

    // Mocked email send
    if (sendResetEmail) await sendResetEmail(email, resetLink);

    res.json({ message: "Password reset link sent" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};


// RESET PASSWORD
export const resetPassword = async (req: Request, res: Response) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: Date.now() }
    }).exec();

    if (!user) {
      return res.status(400).json({ message: "Invalid or expired link" });
    }

    user.password = password; // Hashing is handled by userSchema.pre('save')
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    res.json({ message: "Password has been reset" });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};


// Discord Login: Initiates the OAuth flow
export const discordAuth = passport.authenticate("discord", {
  scope: ["identify", "email"],
});

// Discord Callback: Exchanges code for token and redirects to frontend

// Discord Callback
export const discordCallback = (req: Request, res: Response, next: NextFunction) => {
  passport.authenticate("discord", async (err: Error | null, user: IUser | false | undefined, info: any) => {
    try {
      if (err) {
        console.error("Discord authenticate error:", err);
        return res.redirect(`${process.env.FRONTEND_URL}/auth/discord/callback?error=discord_auth_failed`);
      }

      if (!user) {
        console.warn("Discord authenticate: No user returned", info);
        return res.redirect(`${process.env.FRONTEND_URL}/auth/discord/callback?error=no_user`);
      }

      // Option A: create session (req.login) AND send JWT in redirect
      req.login(user, (loginErr: any) => {
        if (loginErr) {
          console.error("Session login error:", loginErr);
          // still send JWT so frontend can use it
        }

        // Sign JWT
        let token: string;
        try {
          token = signToken({
            id: (user as any).id || (user as any)._id.toString(),
            role: user.role,
            email: user.email,
          });
        } catch (jwtErr) {
          console.error("JWT signing error:", jwtErr);
          return res.redirect(`${process.env.FRONTEND_URL}/auth/discord/callback?error=jwt_failed`);
        }

        console.log(`Discord login success for user: ${user.email}`);
        // Redirect frontend callback route with token and role
        return res.redirect(
          `${process.env.FRONTEND_URL}/auth/discord/callback?token=${token}&role=${user.role}`
        );
      });
    } catch (callbackErr) {
      console.error("Discord callback processing error:", callbackErr);
      return res.redirect(`${process.env.FRONTEND_URL}/auth/discord/callback?error=discord_callback_failed`);
    }
  })(req, res, next);
};