import mongoose, { model, Schema, Types } from "mongoose";

export interface SpecialistFields {
  salon: Types.ObjectId;
  name: string;
  title: string;
  experienceYears?: number;
  bio?: string;
  imageUrl: string;
  specialties: string[];
  isOwner: boolean;
  isActive: boolean;
}

const specialistSchema = new Schema<SpecialistFields>(
  {
    salon: { type: Schema.Types.ObjectId, ref: "Salon", required: true, index: true },
    name: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    experienceYears: { type: Number, min: 0 },
    bio: { type: String, trim: true },
    imageUrl: { type: String, required: true, trim: true },
    specialties: { type: [String], default: [] },
    isOwner: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export const Specialist =
  mongoose.models.Specialist ?? model<SpecialistFields>("Specialist", specialistSchema);
