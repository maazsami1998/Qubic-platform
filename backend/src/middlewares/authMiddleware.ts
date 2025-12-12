import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { Role } from "../models/User";

interface AuthRequest extends Request {
  user?: { id: string; role: Role; email: string };
}

interface JwtPayload {
  id: string;
  role: string;
  email: string;
  iat?: number;
  exp?: number;
}

const ALLOWED_ROLES: Role[] = ["superadmin", "admin", "ambassador", "visitor"];

export const authenticate = (req: AuthRequest, res: Response, next: NextFunction) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const token = header.split(" ")[1];
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    console.error("JWT_SECRET not defined");
    return res.status(500).json({ message: "Server configuration error" });
  }

  try {
    const decoded = jwt.verify(token, secret) as JwtPayload;

    const role = decoded.role as Role;
    if (!ALLOWED_ROLES.includes(role)) {
      return res.status(403).json({ message: "Forbidden: invalid role" });
    }

    req.user = { id: decoded.id, role, email: decoded.email };
    next();
  } catch (err) {
    console.error("auth error:", err);
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};
