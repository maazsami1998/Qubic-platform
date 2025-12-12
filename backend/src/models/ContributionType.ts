import mongoose, { Schema, Document } from "mongoose";

export interface IContributionType extends Document {
  name: string;
  description: string;
  admin_id: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const ContributionTypeSchema = new Schema<IContributionType>(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    admin_id: { type: Schema.Types.ObjectId, ref: "User", required: true }, 
  },
  { timestamps: true }
);

export default mongoose.model<IContributionType>("ContributionType", ContributionTypeSchema);
