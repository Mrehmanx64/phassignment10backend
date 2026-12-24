import mongoose from 'mongoose';
import { Batch } from './batch.model.js';
import { Crop } from '../crops/crop.model.js';
import { Order } from '../orders/order.model.js';
import { fail } from '../../utils/http.js';
export const view = (b: any) => { const { _id, __v, cropId, ...rest } = b.toObject(); return { ...rest, id: String(_id), cropId: String(cropId) }; };
export async function list(q: any) {
  const and: any[] = [{ status: 'open' }];
  if (q.available) and.push({ availableKg: { $gt: 0 } });
  if (q.district) and.push({ district: q.district });
  if (q.category) and.push({ category: q.category });
  if (q.search) { const rx = new RegExp(q.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'); and.push({ $or: [{ title: rx }, { variety: rx }, { cropName: rx }] }); }
  const sortBy: any = q.sort === 'price_asc' || q.sort === 'price-asc' ? { pricePerKg: 1 } : q.sort === 'price_desc' || q.sort === 'price-desc' ? { pricePerKg: -1 } : q.sort === 'harvest' ? { harvestDate: 1 } : { createdAt: -1 };
  const page = Math.max(1, Number(q.page) || 1);
  const limit = Number(q.limit) || 9;
  const [rows, total] = await Promise.all([Batch.find({ $and: and }).sort({ ...sortBy, _id: 1 }).skip((page - 1) * limit).limit(limit), Batch.countDocuments({ $and: and })]);
  return { data: rows.map(view), pagination: { total, page, limit, totalPages: Math.ceil(total / limit) } };
}
export const get = async (id: string) => view((await Batch.findById(id)) ?? fail(404, 'Batch not found'));
const own = async (id: string, email: string) => (await Batch.findOne({ _id: id, operatorEmail: email })) ?? fail(404, 'Batch not found');
export async function create(d: any, user: any) {
  const crop = (await Crop.findOne({ _id: d.cropId, isActive: true })) ?? fail(400, 'Choose an active crop');
  return Batch.create({ ...d, cropName: crop.name, category: crop.category, operatorName: user.name, operatorEmail: user.email, farmName: user.farmName, availableKg: d.totalKg });
}
export async function update(id: string, d: any, op: string) {
  await own(id, op);
  const crop = d.cropId ? ((await Crop.findOne({ _id: d.cropId, isActive: true })) ?? fail(400, 'Choose an active crop')) : null;
  const { totalKg, cropId, ...rest } = d;
  const set: any = Object.fromEntries(Object.entries(rest).map(([k, v]) => [k, { $literal: v }]));
  if (crop) Object.assign(set, { cropId: new mongoose.Types.ObjectId(cropId as string), cropName: { $literal: crop.name }, category: { $literal: crop.category } });
  const filter: any = { _id: id, status: 'open' };
  if (totalKg) { set.totalKg = totalKg; set.availableKg = { $add: ['$availableKg', { $subtract: [totalKg, '$totalKg'] }] }; filter.$expr = { $gte: [totalKg, { $subtract: ['$totalKg', '$availableKg'] }] }; }
  return (await Batch.findOneAndUpdate(filter, [{ $set: set }], { new: true })) ?? fail(409, 'Not open, or total is below kg sold');
}
export async function remove(id: string, op: string) {
  const b = await own(id, op);
  if (await Order.exists({ batchId: id, status: { $in: ['confirmed', 'dispatched', 'delivered'] } })) fail(409, 'Batch has confirmed orders');
  await b.deleteOne();
}
export async function setStatus(id: string, status: 'dispatched' | 'delivered' | 'cancelled', op: string) {
  await mongoose.connection.transaction(async (session) => {
    const from = status === 'delivered' ? 'dispatched' : 'open';
    if (!(await Batch.findOneAndUpdate({ _id: id, operatorEmail: op, status: from }, { status }, { session }))) fail(409, 'Status change not allowed');
    await Order.updateMany({ batchId: id, status: status === 'delivered' ? 'dispatched' : 'confirmed' }, status === 'cancelled' ? { status, paymentStatus: 'refund_pending' } : { status }, { session });
    if (status === 'cancelled') await Order.updateMany({ batchId: id, status: 'pending' }, { status }, { session });
  });
}
export const orders = async (id: string, op: string) => { await own(id, op); return Order.find({ batchId: id }).sort({ createdAt: -1 }); };
