import { Schema, model } from 'mongoose';
export const Crop = model('Crop', new Schema({ name: { type: String, required: true }, slug: { type: String, unique: true }, description: String, image: String, category: { type: String, index: true }, season: String, isActive: { type: Boolean, default: true } }, { timestamps: true }));
