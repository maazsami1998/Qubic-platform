// controllers/ambassadorController.ts
import { Response } from "express";
import User, { IUser, Role } from "../models/User";
import { AuthRequest } from "../types/auth";
import mongoose from "mongoose";

// Create Ambassador
export const createAmbassador = async (req: AuthRequest, res: Response) => {
  try {
    const requester = req.user;
    if (!requester) return res.status(401).json({ message: "Unauthorized" });
    if (requester.role !== "admin") {
      return res.status(403).json({ message: "Only admins can create ambassadors." });
    }

    const { name, community, country, email, password } = req.body;

    if (!name || !community || !country || !email || !password) {
      return res.status(400).json({ message: "All fields are required." });
    }

    const existing = await User.findOne({ email }).exec();
    if (existing) return res.status(409).json({ message: "User with this email already exists." });

    const newAmbassador = new User({
      name,
      community,
      country,
      email,
      password,
      role: "ambassador" as Role,
      admin_id: new mongoose.Types.ObjectId(requester.id),
    } as Partial<IUser>);

    await newAmbassador.save();

    const safeUser = {
      id: newAmbassador.id,
      name: newAmbassador.name,
      email: newAmbassador.email,
      role: newAmbassador.role,
      community: newAmbassador.community,
      country: newAmbassador.country,
      admin_id: newAmbassador.admin_id,
      createdAt: newAmbassador.createdAt,
    };

    return res.status(201).json({ message: "Ambassador created successfully.", user: safeUser });
  } catch (err) {
    console.error("createAmbassador error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

// Get list of ambassadors
export const getAmbassadorList = async (req: AuthRequest, res: Response) => {
  try {
    const requester = req.user;
    if (!requester) return res.status(401).json({ message: "Unauthorized" });
    if (requester.role !== "admin") return res.status(403).json({ message: "Forbidden" });

    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.max(1, Math.min(100, Number(req.query.limit) || 20));
    const skip = (page - 1) * limit;
    const search = (req.query.search as string)?.trim() || "";
    const community = (req.query.community as string)?.trim() || "";
    const sortBy = (req.query.sortBy as string) || "createdAt";
    const sortOrder = req.query.sortOrder === "asc" ? 1 : -1;

    // 🔹 Filter ambassadors by the current admin’s id
    const filter: any = { 
      role: "ambassador", 
      admin_id: new mongoose.Types.ObjectId(requester.id) 
    };

    if (search) {
      const re = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [{ name: re }, { email: re }];
    }

    if (community) filter.community = community;

    const [total, ambassadors] = await Promise.all([
      User.countDocuments(filter),
      User.find(filter)
        .select("-password -__v")
        .sort({ [sortBy]: sortOrder })
        .skip(skip)
        .limit(limit)
        .lean(),
    ]);

    const totalPages = Math.ceil(total / limit);

    return res.status(200).json({
      meta: { total, page, limit, totalPages },
      data: ambassadors.map((a) => ({
        id: a._id,
        name: a.name,
        email: a.email,
        role: a.role,
        community: a.community,
        country: a.country,
        admin_id: a.admin_id,
      })),
    });
  } catch (err) {
    console.error("getAmbassadorList error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

// Update ambassador
export const updateAmbassador = async (req: AuthRequest, res: Response) => {
  try {
    const requester = req.user;
    if (!requester) return res.status(401).json({ message: "Unauthorized" });
    if (requester.role !== "admin") return res.status(403).json({ message: "Forbidden" });

    const { id } = req.params;
    const { name, community, country, email, password } = req.body;

    const ambassador = await User.findOne({ _id: id, role: "ambassador" });
    if (!ambassador) return res.status(404).json({ message: "Ambassador not found" });

    if (email && email !== ambassador.email) {
      const existing = await User.findOne({ email });
      if (existing) return res.status(409).json({ message: "Email already in use" });
      ambassador.email = email;
    }

    if (name) ambassador.name = name;
    if (community) ambassador.community = community;
    if (country) ambassador.country = country;
    if (password) ambassador.password = password;

    await ambassador.save();

    const safeUser = {
      id: ambassador.id,
      name: ambassador.name,
      email: ambassador.email,
      community: ambassador.community,
      country: ambassador.country,
      role: ambassador.role,
      updatedAt: ambassador.createdAt,
    };

    return res.status(200).json({ message: "Ambassador updated successfully", user: safeUser });
  } catch (err) {
    console.error("updateAmbassador error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

// Delete ambassador
export const deleteAmbassador = async (req: AuthRequest, res: Response) => {
  try {
    const requester = req.user;
    if (!requester) return res.status(401).json({ message: "Unauthorized" });
    if (requester.role !== "admin") return res.status(403).json({ message: "Access denied" });

    const { id } = req.params;
    const deleted = await User.findOneAndDelete({ _id: id, role: "ambassador" });

    if (!deleted) return res.status(404).json({ message: "Ambassador not found" });

    return res.status(200).json({ message: "Ambassador deleted successfully" });
  } catch (err) {
    console.error("deleteAmbassador error:", err);
    return res.status(500).json({ message: "Server error", error: String(err) });
  }
};

// Get total ambassadors count
export const getTotalAmbassadorCount = async (req: any, res: Response) => {
  try {
    const total = await User.countDocuments({
      role: "ambassador",
    });

    return res.status(200).json({ total });
  } catch (err) {
    console.error("getTotalAmbassadorCount error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};
