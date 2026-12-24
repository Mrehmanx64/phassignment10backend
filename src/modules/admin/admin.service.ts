import { User } from '../users/user.model.js';
import { Batch } from '../batches/batch.model.js';
import { Order } from '../orders/order.model.js';
import { Payment } from '../payments/payment.model.js';
import { view } from '../batches/batch.service.js';
import { Crop } from '../crops/crop.model.js';
const lookup = (from: string, localField: string, as: string): any[] => [{ $lookup: { from, localField, foreignField: '_id', as } }, { $unwind: `$${as}` }];
// one amount per paid order, so refunds and duplicate payments are not counted
const revenue: any[] = [{ $match: { status: 'VALID' } }, { $group: { _id: '$orderId', amount: { $first: '$amount' } } }, ...lookup('orders', '_id', 'o'), { $match: { 'o.paymentStatus': 'paid' } }];
export const batches = async () => (await Batch.find().sort({ createdAt: -1 })).map(view);
export const payments = () => Payment.find().sort({ createdAt: -1 });
export const crops = () => Crop.find().sort('name');
export async function stats() {
  const [roles, pending, totalBatches, total, byCategory, ordersByMonth] = await Promise.all([
    User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
    User.countDocuments({ role: 'operator', isVerified: { $ne: true } }), Batch.countDocuments(),
    Payment.aggregate([...revenue, { $group: { _id: null, sum: { $sum: '$amount' } } }]),
    Payment.aggregate([...revenue, ...lookup('batches', 'o.batchId', 'b'), { $group: { _id: '$b.category', revenue: { $sum: '$amount' } } }]),
    Order.aggregate([{ $group: { _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } }, orders: { $sum: 1 } } }, { $sort: { _id: 1 } }])]);
  const count = (r: string) => roles.find((x) => x._id === r)?.count ?? 0;
  return { totalUsers: roles.reduce((s, r) => s + r.count, 0), totalOperators: count('operator'), pendingVerifications: pending, totalBatches, totalRevenue: total[0]?.sum ?? 0, byCategory, ordersByMonth };
}
export async function operatorStats(email: string) {
  const [b] = await Batch.aggregate([{ $match: { operatorEmail: email } }, { $group: { _id: null, total: { $sum: 1 }, open: { $sum: { $cond: [{ $eq: ['$status', 'open'] }, 1, 0] } } } }]);
  const paid = { $eq: ['$paymentStatus', 'paid'] };
  const [o] = await Order.aggregate([{ $match: { operatorEmail: email } }, { $group: { _id: null,
    sold: { $sum: { $cond: [paid, '$quantityKg', 0] } }, revenue: { $sum: { $cond: [paid, '$totalAmount', 0] } },
    pending: { $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] } }, completed: { $sum: { $cond: [{ $eq: ['$status', 'delivered'] }, 1, 0] } } } }]);
  return { totalBatches: b?.total ?? 0, openBatches: b?.open ?? 0, totalSoldKg: o?.sold ?? 0, totalRevenue: o?.revenue ?? 0, pendingOrders: o?.pending ?? 0, completedOrders: o?.completed ?? 0 };
}
export const operatorBatches = async (email: string) => (await Batch.find({ operatorEmail: email }).sort({ createdAt: -1 })).map(view);
export const operatorOrders = (email: string) => Order.find({ operatorEmail: email }).sort({ createdAt: -1 });
