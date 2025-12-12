import mongoose, { Schema, Document } from "mongoose";

export interface IHelp extends Document {
  name: string;
  email: string;
  description: string;
  user_id: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const HelpSchema = new Schema<IHelp>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    description: { type: String, required: true },
    user_id: { type: Schema.Types.ObjectId, ref: "User", required: true }
  },
  {
    timestamps: true
  }
);

const Help = mongoose.model<IHelp>("Help", HelpSchema);

export default Help;
