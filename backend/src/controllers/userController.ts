import { Request, Response } from "express";
import User from "../models/User";

export const me = async (req: Request, res: Response) => {
  const user = await User.findById(req.user?.id).select("-password");
  res.json(user);
};

export const listUsers = async (req: Request, res: Response) => {
  const users = await User.find().select("-password");
  res.json(users);
};

export const getUser = async (req: Request, res: Response) => {
  const user = await User.findById(req.params.id).select("-password");
  if (!user) return res.status(404).json({ message: "User not found" });
  res.json(user);
};

export const updateUser = async (req: Request, res: Response) => {
  const { id } = req.params;
  const updates = req.body;
  const updated = await User.findByIdAndUpdate(id, updates, { new: true }).select("-password");
  res.json(updated);
};

export const deleteUser = async (req: Request, res: Response) => {
  const { id } = req.params;
  await User.findByIdAndDelete(id);
  res.json({ message: "User deleted" });
};
