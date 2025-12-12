import { Request } from "express";
import { Role } from "../models/User";

export interface AuthRequest extends Request {
  user?: { id: string; role: Role; email: string };
}

export interface JwtPayload {
  id: string;
  role: Role | string;
  email: string;
  iat?: number;
  exp?: number;
}
