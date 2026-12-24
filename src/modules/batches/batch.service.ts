import mongoose from 'mongoose';
import { Batch } from './batch.model.js';
import { Crop } from '../crops/crop.model.js';
import { Order } from '../orders/order.model.js';
import { fail } from '../../utils/http.js';
export const full = (q: any) => q.populate('cropId', 'name category').populate('operatorId', 'name farmName');
// shape expected by the frontend Batch type
export const view = (b: any) => { const { _id, cropId, operatorId, images, __v, ...rest } = b.toObject(); return { ...rest, id: String(_id), cropId: cropId?._id, cropName: cropId?.name, category: cropId?.category, farmName: operatorId?.farmName, operatorName: operatorId?.name, images, image: images[0] }; };
export async function list(q: any) {
  const and: any[] = [{ status: 'open' }];
  if (q.available) and.push({ availableKg: { $gt: 0 } });
  if (q.district) and.push({ district: q.district });
  if (q.category) and.push({ cropId: { $in: await Crop.distinct('_id', { category: q.category }) } });
  if (q.search) { const rx = new RegExp(q.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'); and.push({ $or: [{ title: rx }, { variety: rx }, { cropId: { $in: await Crop.distinct('_id', { name: rx }) } }] }); }
  const sortBy: any = q.sort === 'price_asc' || q.sort === 'price-asc' ? { pricePerKg: 1 } : q.sort === 'price_desc' || q.sort === 'price-desc' ? { pricePerKg: -1 } : q.sort === 'harvest' ? { harvestDate: 1 } : { createdAt: -1 };
  const page = Math.max(1, Number(q.page) || 1);
  const limit = Number(q.limit) || 9;
  const [rows, total] = await Promise.all([full(Batch.find({ $and: and }).sort({ ...sortBy, _id: 1 }).skip((page - 1) * limit).limit(limit)), Batch.countDocuments({ $and: and })]);
  return { data: rows.map(view), pagination: { total, page, limit, totalPages: Math.ceil(total / limit) } };
}
export const get = async (id: string) => view((await full(Batch.findById(id))) ?? fail(404, 'Batch not found'));
const own = async (id: string, op: string) => (await Batch.findOne({ _id: id, operatorId: op })) ?? fail(404, 'Batch not found');
export async function create(d: any, op: string) {
  if (!(await Crop.exists({ _id: d.cropId, isActive: true }))) fail(400, 'Choose an active crop');
  return Batch.create({ ...d, operatorId: op, availableKg: d.totalKg });
}
export async function update(id: string, d: any, op: string) {
  await own(id, op);
  if (d.cropId && !(await Crop.exists({ _id: d.cropId, isActive: true }))) fail(400, 'Choose an active crop');
  const { totalKg, cropId, ...rest } = d;
  const set: any = Object.fromEntries(Object.entries(rest).map(([k, v]) => [k, { $literal: v }]));
  if (cropId) set.cropId = new mongoose.Types.ObjectId(cropId as string);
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
    if (!(await Batch.findOneAndUpdate({ _id: id, operatorId: op, status: from }, { status }, { session }))) fail(409, 'Status change not allowed');
    await Order.updateMany({ batchId: id, status: status === 'delivered' ? 'dispatched' : 'confirmed' }, status === 'cancelled' ? { status, paymentStatus: 'refund_pending' } : { status }, { session });
    if (status === 'cancelled') await Order.updateMany({ batchId: id, status: 'pending' }, { status }, { session });
  });
}
export const orders = async (id: string, op: string) => { await own(id, op); return Order.find({ batchId: id }).populate('buyerId', 'name').sort({ createdAt: -1 }); };
