import { Schema, model } from 'mongoose';
const ref = (r: string) => ({ type: Schema.Types.ObjectId, ref: r, required: true, index: true });
export const Payment = model('Payment', new Schema({
  orderId: ref('Order'), batchId: ref('Batch'), tranId: { type: String, unique: true }, valId: String, amount: Number, currency: { type: String, default: 'BDT' },
  status: { type: String, enum: ['VALID', 'FAILED', 'CANCELLED'] }, cardType: String, buyerEmail: { type: String, index: true }, operatorEmail: String, cropName: String }, { timestamps: true }));
