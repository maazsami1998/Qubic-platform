import { Request, Response } from "express";
import Help from "../models/Help";
import User from "../models/User";


// CREATE HELP REQUEST
export const createHelp = async (req: any, res: Response) => {
  try {
    const { name, email, description } = req.body;

    if (!name || !email || !description) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const help = await Help.create({
      name,
      email,
      description,
      user_id: req.user.id,
    });

    res.status(201).json({
      message: "Help request submitted",
      help,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};


// GET ALL HELP REQUESTS (ADMIN / SUPERADMIN)
export const getHelpRequests = async (req: any, res: Response) => {
  try {
    const loggedInUser = req.user; // { id, role }

    let filter: any = {};

    // If admin → fetch only help requests of ambassadors under this admin
    if (loggedInUser.role === "admin") {
      // Find ambassadors that belong to this admin
      const ambassadors = await User.find({ admin_id: loggedInUser.id }).select("_id");

      const ambassadorIds = ambassadors.map(a => a._id);

      filter = { user_id: { $in: ambassadorIds } };
    }

    // Superadmin sees all
    // Visitor or ambassador should NOT access this API (middleware should block them)

    const helps = await Help.find(filter)
      .populate("user_id", "name email role admin_id");

    res.json({
      message: "Help requests fetched",
      helps,
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};


// GET HELP REQUESTS BY LOGGED IN USER
export const getMyHelpRequests = async (req: any, res: Response) => {
  try {
    const helps = await Help.find({ user_id: req.user.id });

    res.json({
      message: "User help requests fetched",
      helps,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};
