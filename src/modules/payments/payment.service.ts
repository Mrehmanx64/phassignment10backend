import mongoose from 'mongoose';
import { randomBytes } from 'node:crypto';
import { env } from '../../config/env.js';
import { Payment } from './payment.model.js';
import { Order } from '../orders/order.model.js';
import { Batch } from '../batches/batch.model.js';
import { fail } from '../../utils/http.js';
const host = `https://${env.SSLCOMMERZ_IS_SANDBOX === 'true' ? 'sandbox' : 'securepay'}.sslcommerz.com`;
const creds = { store_id: env.SSLCOMMERZ_STORE_ID, store_passwd: env.SSLCOMMERZ_STORE_PASSWORD };
export async function init(order: any, user: any, title: string) {
  const cb = (p: string) => `${env.BETTER_AUTH_URL}/api/payments/${p}`;
  const body = new URLSearchParams({ ...creds, total_amount: String(order.totalPrice), currency: 'BDT', tran_id: `${order.id}-${randomBytes(2).toString('hex')}`, success_url: cb('success'), fail_url: cb('fail'), cancel_url: cb('cancel'),
    cus_name: user.name, cus_email: user.email, cus_phone: order.phone, cus_add1: order.deliveryAddress, cus_city: order.deliveryDistrict, cus_country: 'Bangladesh', shipping_method: 'NO', product_name: title, product_category: 'Food', product_profile: 'general' });
  const r: any = await (await fetch(`${host}/gwprocess/v4/api.php`, { method: 'POST', body })).json();
  return r.GatewayPageURL || fail(502, 'Payment could not start');
}
const base = (o: any, transactionId: string) => ({ orderId: o._id, buyerId: o.buyerId, transactionId, amount: o.totalPrice });
export async function success(tranId: string, valId = '') {
  const order = (await Order.findById(tranId.split('-')[0])) ?? fail(404, 'Order not found');
  const q = new URLSearchParams({ ...creds, val_id: valId, format: 'json' });
  const v: any = await (await fetch(`${host}/validator/api/validationserverAPI.php?${q}`)).json();
  if (!['VALID', 'VALIDATED'].includes(v.status) || v.tran_id !== tranId || v.currency_type !== 'BDT' || Number(v.amount) !== order.totalPrice) fail(400, 'Payment validation failed');
  let result = '';
  await mongoose.connection.transaction(async (session) => {
    const done = await Payment.findOne({ transactionId: tranId, status: 'VALID' }).session(session);
    const o = (await Order.findById(order._id).session(session))!;
    if (done) { result = o.paymentStatus === 'refund_pending' ? 'refund' : ''; return; }
    const stock = ['pending', 'failed'].includes(o.paymentStatus) && await Batch.findOneAndUpdate({ _id: o.batchId, status: 'open', availableKg: { $gte: o.quantityKg } }, { $inc: { availableKg: -o.quantityKg! } }, { session });
    await Payment.findOneAndUpdate({ transactionId: tranId }, { ...base(o, tranId), status: 'VALID', gatewayResponse: v }, { upsert: true, session });
    // a second paid attempt on an already paid order only needs a refund of that payment
    if (o.paymentStatus === 'pending' || o.paymentStatus === 'failed') await o.set(stock ? { status: 'confirmed', paymentStatus: 'paid' } : { status: 'cancelled', paymentStatus: 'refund_pending' }).save({ session });
    result = stock ? '' : 'refund';
  });
  return `success?tranId=${tranId}${result ? '&soldOut=1' : ''}`;
}
export async function unpaid(tranId: string, status: 'FAILED' | 'CANCELLED') {
  const o = await Order.findOneAndUpdate({ _id: tranId.split('-')[0], paymentStatus: 'pending' }, { status: 'cancelled', paymentStatus: 'failed' });
  if (o) await Payment.updateOne({ transactionId: tranId }, { $setOnInsert: { ...base(o, tranId), status } }, { upsert: true });
  return `${status === 'FAILED' ? 'fail' : 'cancel'}?batchId=${o?.batchId ?? ''}`;
}
export const mine = (id: string) => Payment.find({ buyerId: id }).select('orderId transactionId amount status createdAt gatewayResponse.card_type').populate({ path: 'orderId', model: 'Order', select: 'batchId', populate: { path: 'batchId', model: 'Batch', select: 'title' } }).sort({ createdAt: -1 });
