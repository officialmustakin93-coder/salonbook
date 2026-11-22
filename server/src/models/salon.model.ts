import mongoose, { model, Schema } from "mongoose";

export interface SalonFields {
  name: string;
  slug: string;
  description: string;
  address: string;
  phone?: string;
  ownerName: string;
  imageUrl: string;
  isActive: boolean;
}

const salonSchema = new Schema<SalonFields>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    phone: { type: String, trim: true },
    ownerName: { type: String, required: true, trim: true },
    imageUrl: { type: String, required: true, trim: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export const Salon =
  mongoose.models.Salon ?? model<SalonFields>("Salon", salonSchema);
