import mongoose, { model, Schema } from "mongoose";

export const serviceCategories = ["Hair", "Nail", "Skin"] as const;
export type ServiceCategory = (typeof serviceCategories)[number];

export interface ServiceFields {
  category: ServiceCategory;
  name: string;
  slug: string;
  description: string;
  price: number;
  durationMinutes?: number;
  imageUrl: string;
  isActive: boolean;
}

const serviceSchema = new Schema<ServiceFields>(
  {
    category: { type: String, enum: serviceCategories, required: true },
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    durationMinutes: { type: Number, min: 1 },
    imageUrl: { type: String, required: true, trim: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export const Service =
  mongoose.models.Service ?? model<ServiceFields>("Service", serviceSchema);
