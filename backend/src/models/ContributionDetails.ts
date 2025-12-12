import mongoose, { Schema, Document } from "mongoose";

export interface IContributionDetails extends Document {
  contribution_type_id: mongoose.Types.ObjectId;
  ambassador_id: mongoose.Types.ObjectId;
  submission_url: string;
  description: string;
  date: Date;
  status: "pending" | "approved" | "rejected";
  points: number;
  rejection_reason?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ContributionDetailsSchema = new Schema<IContributionDetails>(
  {
    contribution_type_id: {
      type: Schema.Types.ObjectId,
      ref: "ContributionType",
      required: true
    },
    ambassador_id: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    submission_url: { type: String, required: true },
    description: { type: String, required: true, trim: true },
    date: { type: Date, default: Date.now },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending"
    },
    points: { type: Number, default: 0 },
    rejection_reason: { type: String },
  },
  { timestamps: true }
);

export default mongoose.model<IContributionDetails>(
  "ContributionDetails",
  ContributionDetailsSchema
);
