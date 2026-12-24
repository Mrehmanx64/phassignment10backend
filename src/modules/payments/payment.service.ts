import mongoose from 'mongoose';
import { env } from '../../config/env.js';
import { Payment } from './payment.model.js';
import { Order } from '../orders/order.model.js';
import { Batch } from '../batches/batch.model.js';
import { fail } from '../../utils/http.js';
const host = `https://${env.SSLCOMMERZ_IS_SANDBOX === 'true' ? 'sandbox' : 'securepay'}.sslcommerz.com`;
const creds = { store_id: env.SSLCOMMERZ_STORE_ID, store_passwd: env.SSLCOMMERZ_STORE_PASSWORD };
export async function init(order: any, user: any, title: string) {
  const cb = (p: string) => `${env.BETTER_AUTH_URL}/api/payments/${p}`;
  const body = new URLSearchParams({ ...creds, total_amount: String(order.totalAmount), currency: 'BDT', tran_id: order.tranId!, success_url: cb('success'), fail_url: cb('fail'), cancel_url: cb('cancel'),
    cus_name: user.name, cus_email: user.email, cus_phone: order.buyerPhone, cus_add1: order.deliveryAddress, cus_city: order.deliveryDistrict, cus_country: 'Bangladesh', shipping_method: 'NO', product_name: title, product_category: 'Food', product_profile: 'general' });
  const r: any = await (await fetch(`${host}/gwprocess/v4/api.php`, { method: 'POST', body })).json();
  return r.GatewayPageURL || fail(502, 'Payment could not start');
}
const base = (o: any) => ({ orderId: o._id, batchId: o.batchId, tranId: o.tranId, amount: o.totalAmount, buyerEmail: o.buyerEmail, operatorEmail: o.operatorEmail, cropName: o.cropName });
export async function success(tranId: string, valId = '') {
  const order = (await Order.findById(tranId.split('-')[0])) ?? fail(404, 'Order not found');
  const q = new URLSearchParams({ ...creds, val_id: valId, format: 'json' });
  const v: any = await (await fetch(`${host}/validator/api/validationserverAPI.php?${q}`)).json();
  if (!['VALID', 'VALIDATED'].includes(v.status) || v.tran_id !== tranId || v.currency_type !== 'BDT' || Number(v.amount) !== order.totalAmount || order.tranId !== tranId) fail(400, 'Payment validation failed');
  let result = '';
  await mongoose.connection.transaction(async (session) => {
    const done = await Payment.findOne({ tranId, status: 'VALID' }).session(session);
    const o = (await Order.findById(order._id).session(session))!;
    if (done) { result = o.paymentStatus === 'refund_pending' ? 'refund' : ''; return; }
    const stock = o.paymentStatus === 'unpaid' && await Batch.findOneAndUpdate({ _id: o.batchId, status: 'open', availableKg: { $gte: o.quantityKg } }, { $inc: { availableKg: -o.quantityKg! } }, { session });
    await Payment.findOneAndUpdate({ tranId }, { ...base(o), status: 'VALID', valId, cardType: v.card_type }, { upsert: true, session });
    // a second paid attempt on an already paid order only needs a refund of that payment
    if (o.paymentStatus === 'unpaid') await o.set(stock ? { status: 'confirmed', paymentStatus: 'paid' } : { status: 'cancelled', paymentStatus: 'refund_pending' }).save({ session });
    result = stock ? '' : 'refund';
  });
  return `success?tranId=${tranId}${result ? '&soldOut=1' : ''}`;
}
export async function unpaid(tranId: string, status: 'FAILED' | 'CANCELLED') {
  const o = await Order.findOneAndUpdate({ _id: tranId.split('-')[0], paymentStatus: 'unpaid', status: 'pending' }, { status: 'failed' });
  if (o) await Payment.updateOne({ tranId }, { $setOnInsert: { ...base(o), status } }, { upsert: true });
  return `${status === 'FAILED' ? 'fail' : 'cancel'}?batchId=${o?.batchId ?? ''}`;
}
export const mine = (email: string) => Payment.find({ buyerEmail: email }).populate({ path: 'batchId', model: 'Batch', select: 'title' }).sort({ createdAt: -1 });
