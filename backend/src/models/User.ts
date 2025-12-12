import mongoose, { Document, Schema } from "mongoose";
import bcrypt from "bcryptjs";

export type Role = "superadmin" | "admin" | "ambassador" | "visitor";

export interface IUser extends Document {
  _id: mongoose.Types.ObjectId;
  id?: string;
  name: string;
  community: string;
  country: string;
  email: string;
  password: string;
  role: Role;
  createdAt: Date;
  admin_id?: mongoose.Types.ObjectId;

  // Added for password reset
  resetPasswordToken?: string;
  resetPasswordExpires?: Date;

  discordId?: string;
  discordUsername?: string;
  discordAvatar?: string;

  comparePassword(password: string): Promise<boolean>;
}

const userSchema = new Schema<IUser>({
  name: { type: String, required: true, trim: true },
  community: { type: String, trim: true },
  country: { type: String, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  role: {
    type: String,
    enum: ["superadmin", "admin", "ambassador", "visitor"],
    default: "visitor",
  },
  admin_id: { type: Schema.Types.ObjectId, ref: "User", required: false },
  createdAt: { type: Date, default: Date.now },

  // Reset password fields
  resetPasswordToken: { type: String },
  resetPasswordExpires: { type: Date },

  discordId: { type: String, unique: true, sparse: true },
  discordUsername: { type: String },
  discordAvatar: { type: String },
  
});

// Hash password before saving
userSchema.pre("save", async function (next) {
  const user = this as IUser;
  if (!user.isModified("password")) return next();

  const salt = await bcrypt.genSalt(
    parseInt(process.env.BCRYPT_SALT_ROUNDS || "10", 10)
  );
  user.password = await bcrypt.hash(user.password, salt);
  next();
});

// Compare password
userSchema.methods.comparePassword = async function (
  password: string
): Promise<boolean> {
  return bcrypt.compare(password, this.password);
};

const User = mongoose.model<IUser>("User", userSchema);
export default User;