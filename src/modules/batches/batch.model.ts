import { Schema, model } from 'mongoose';
const ref = (r: string) => ({ type: Schema.Types.ObjectId, ref: r, required: true, index: true });
export const Batch = model('Batch', new Schema({ operatorId: ref('User'), cropId: ref('Crop'), title: String, description: String, variety: String, district: { type: String, index: true }, location: String,
  totalKg: Number, availableKg: { type: Number, min: 0 }, pricePerKg: Number, minOrderKg: Number, deliveryCharge: Number, harvestDate: { type: Date, index: true }, images: [String],
  status: { type: String, enum: ['open', 'dispatched', 'delivered', 'cancelled'], default: 'open', index: true } }, { timestamps: true }));
