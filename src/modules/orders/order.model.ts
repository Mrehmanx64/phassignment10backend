import { Schema, model } from 'mongoose';
export const Order = model('Order', new Schema({
  batchId: { type: Schema.Types.ObjectId, ref: 'Batch', required: true, index: true },
  batchTitle: String, cropName: String, image: String, harvestDate: Date, operatorEmail: { type: String, index: true }, farmName: String,
  buyerName: String, buyerEmail: { type: String, required: true, index: true }, buyerPhone: String, deliveryAddress: String, deliveryDistrict: String,
  quantityKg: Number, pricePerKg: Number, deliveryCharge: Number, totalAmount: Number,
  status: { type: String, enum: ['pending', 'confirmed', 'dispatched', 'delivered', 'failed', 'cancelled'], default: 'pending' },
  paymentStatus: { type: String, enum: ['unpaid', 'paid', 'refund_pending'], default: 'unpaid' },
  tranId: { type: String, required: true, unique: true } }, { timestamps: true }));
