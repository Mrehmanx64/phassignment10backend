import { Order } from './order.model.js';
import { Batch } from '../batches/batch.model.js';
import * as pay from '../payments/payment.service.js';
import { fail } from '../../utils/http.js';
export async function create(d: any, user: any) {
  const b = await Batch.findById(d.batchId);
  if (!b || b.status !== 'open' || b.harvestDate! <= new Date()) return fail(400, 'Orders are closed');
  if (d.quantityKg < b.minOrderKg! || d.quantityKg > b.availableKg!) fail(400, 'Invalid quantity');
  const order = await Order.create({ ...d, buyerId: user.id, pricePerKg: b.pricePerKg, deliveryCharge: b.deliveryCharge, totalPrice: d.quantityKg * b.pricePerKg! + b.deliveryCharge! });
  return { orderId: order.id, url: await pay.init(order, user, b.title!) };
}
export const mine = (id: string) => Order.find({ buyerId: id }).populate({ path: 'batchId', select: 'title images harvestDate operatorId', populate: { path: 'operatorId', select: 'farmName' } }).sort({ createdAt: -1 });
