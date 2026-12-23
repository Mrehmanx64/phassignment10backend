import { Schema, model } from 'mongoose';
const ref = { type: Schema.Types.ObjectId, required: true, index: true };
export const Payment = model('Payment', new Schema({ orderId: ref, buyerId: ref, transactionId: { type: String, unique: true }, amount: Number, currency: { type: String, default: 'BDT' }, gateway: { type: String, default: 'sslcommerz' }, status: { type: String, enum: ['VALID', 'FAILED', 'CANCELLED'] }, gatewayResponse: Object }, { timestamps: true }));
