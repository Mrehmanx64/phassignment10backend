import { Schema, model } from 'mongoose';
const ref = (r: string) => ({ type: Schema.Types.ObjectId, ref: r, required: true, index: true });
export const Order = model('Order', new Schema({ buyerId: ref('User'), batchId: ref('Batch'), quantityKg: Number, pricePerKg: Number, deliveryCharge: Number, totalPrice: Number, phone: String, deliveryAddress: String, deliveryDistrict: String,
  status: { type: String, enum: ['pending', 'confirmed', 'dispatched', 'delivered', 'cancelled'], default: 'pending' },
  paymentStatus: { type: String, enum: ['pending', 'paid', 'failed', 'refund_pending', 'refunded'], default: 'pending' } }, { timestamps: true }));
