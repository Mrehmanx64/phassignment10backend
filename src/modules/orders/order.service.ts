import { Types } from 'mongoose';
import { randomBytes } from 'node:crypto';
import { Order } from './order.model.js';
import { Batch } from '../batches/batch.model.js';
import * as pay from '../payments/payment.service.js';
import { fail } from '../../utils/http.js';
export async function create(d: any, user: any) {
  const b = await Batch.findById(d.batchId);
  if (!b || b.status !== 'open' || b.harvestDate! <= new Date()) return fail(400, 'Orders are closed');
  if (d.quantityKg < b.minOrderKg! || d.quantityKg > b.availableKg!) fail(400, 'Invalid quantity');
  const _id = new Types.ObjectId();
  const order = await Order.create({
    ...d, _id, tranId: `${_id}-${randomBytes(2).toString('hex')}`,
    batchTitle: b.title, cropName: b.cropName, image: b.image, harvestDate: b.harvestDate, operatorEmail: b.operatorEmail, farmName: b.farmName,
    buyerName: user.name, buyerEmail: user.email, pricePerKg: b.pricePerKg, deliveryCharge: b.deliveryCharge,
    totalAmount: d.quantityKg * b.pricePerKg! + b.deliveryCharge!,
  });
  return { orderId: order.id, url: await pay.init(order, user, b.title!) };
}
export const mine = (email: string) => Order.find({ buyerEmail: email }).sort({ createdAt: -1 });
