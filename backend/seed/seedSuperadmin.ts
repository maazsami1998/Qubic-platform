import dotenv from "dotenv";
import connectDB from "../src/config/db";
import User from "../src/models/User";

dotenv.config();

const seed = async () => {
  await connectDB(process.env.MONGO_URI as string);
  const email = "superadmin@example.com";
  const existing = await User.findOne({ email });
  if (existing) {
    console.log("Superadmin already exists");
    process.exit(0);
  }

  const user = new User({
    name: "Super Admin",
    community: "Super Admin",
    country: "UK",
    email,
    password: "12345678",
    role: "superadmin"
  });
  await user.save();
  console.log("Superadmin created successfully");
  process.exit(0);
};

seed();
