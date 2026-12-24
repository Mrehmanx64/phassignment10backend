import { Schema, model } from 'mongoose';
export const Batch = model('Batch', new Schema({
  cropId: { type: Schema.Types.ObjectId, ref: 'Crop', required: true, index: true }, cropName: String, category: { type: String, index: true },
  title: String, description: String, variety: String, image: String, district: { type: String, index: true }, location: String,
  harvestDate: { type: Date, index: true }, totalKg: Number, availableKg: { type: Number, min: 0 }, pricePerKg: Number, minOrderKg: Number, deliveryCharge: Number,
  status: { type: String, enum: ['open', 'dispatched', 'delivered', 'cancelled'], default: 'open', index: true },
  operatorName: String, operatorEmail: { type: String, required: true, index: true }, farmName: String }, { timestamps: true }));
