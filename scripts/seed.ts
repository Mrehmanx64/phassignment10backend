import mongoose from 'mongoose';
import { auth } from '../src/config/auth.js';
import { User } from '../src/modules/users/user.model.js';
import { Crop } from '../src/modules/crops/crop.model.js';
import { Batch } from '../src/modules/batches/batch.model.js';
import { Order } from '../src/modules/orders/order.model.js';
import { Payment } from '../src/modules/payments/payment.model.js';
const { ADMIN_EMAIL, ADMIN_PASSWORD, SEED_PASSWORD } = process.env;
if (!ADMIN_EMAIL || !ADMIN_PASSWORD || !SEED_PASSWORD) throw new Error('Set ADMIN_EMAIL, ADMIN_PASSWORD and SEED_PASSWORD');
async function account(email: string, password: string, name: string, role: string, district: string, isVerified = false) {
  let user = await User.findOne({ email: email.toLowerCase() });
  if (role === 'admin' && user && user.role !== 'admin') throw new Error('ADMIN_EMAIL is already a normal account. Refusing to promote it.');
  if (!user) await auth.api.signUpEmail({ body: { email, password, name, role, district, phone: '01700000000', address: district, ...(role === 'operator' && { farmName: `${name} Farm` }) } as any });
  return (await User.findOneAndUpdate({ email: email.toLowerCase() }, { role, isVerified }, { new: true }))!;
}
await account(ADMIN_EMAIL, ADMIN_PASSWORD, 'Admin', 'admin', 'Dhaka');
const demo = (n: string) => `${n}@krishihaat.test`;
const ops = [await account(demo('barind'), SEED_PASSWORD, 'Barind', 'operator', 'Rajshahi', true), await account(demo('uttor'), SEED_PASSWORD, 'Uttor', 'operator', 'Dinajpur', true)];
await account(demo('pending'), SEED_PASSWORD, 'Natun', 'operator', 'Natore');
const buyers = [];
for (let i = 1; i <= 5; i++) buyers.push(await account(demo(`buyer${i}`), SEED_PASSWORD, `Buyer ${i}`, 'user', 'Dhaka'));
const names: [string, string, number, string][] = [['Himsagar Mango', 'Fruit', 120, 'mango'], ['Langra Mango', 'Fruit', 105, 'mango'], ['Lychee', 'Fruit', 260, 'lychee'], ['Chinigura Rice', 'Rice & Grain', 150, 'rice'], ['Sundarbans Honey', 'Honey & Dairy', 950, 'honey'], ['Freshwater Fish', 'Fish', 380, 'fish'], ['Seasonal Vegetables', 'Vegetable', 70, 'vegetables'], ['Red Chilli', 'Spice', 300, 'chili']];
const image = (tag: string, i: number) => `https://loremflickr.com/800/600/${tag}?lock=${i + 1}`;
const crops = [];
for (const [i, [name, category, , tag]] of names.entries()) crops.push((await Crop.findOneAndUpdate({ slug: name.toLowerCase().replace(/\s+/g, '-') }, { $setOnInsert: { name, category, season: 'Seasonal', description: `Fresh ${name}`, image: image(tag, i) } }, { upsert: true, new: true }))!);
const states = ['open', 'open', 'open', 'open', 'open', 'open', 'open', 'open', 'dispatched', 'delivered', 'delivered', 'cancelled'];
const districts = ['Rajshahi', 'Chapainawabganj', 'Dinajpur', 'Rangpur', 'Satkhira', 'Khulna', 'Bogura', 'Pabna'];
for (const [i, status] of states.entries()) {
  const c = i % 8, [name, , price, tag] = names[c], qty = status === 'cancelled' ? 0 : i === 2 ? 100 : 20, totalKg = i === 2 ? 100 : 500;
  const title = `${districts[c]} ${name} lot ${i + 1}`;
  const batch = (await Batch.findOneAndUpdate({ title }, { $setOnInsert: { operatorId: ops[i % 2]._id, cropId: crops[c]._id, description: `Grown in ${districts[c]}.`, district: districts[c], totalKg, availableKg: totalKg - qty, pricePerKg: price, minOrderKg: 5, deliveryCharge: 100, images: [image(tag, i)], status, harvestDate: new Date(Date.now() + (status === 'open' ? 20 + i * 4 : -10) * 864e5) } }, { upsert: true, new: true }))!;
  if (!qty) continue;
  const _id = new mongoose.Types.ObjectId(`5eed${String(i).padStart(20, '0')}`), buyer = buyers[i % 5], totalPrice = qty * price + 100;
  await Order.updateOne({ _id }, { $setOnInsert: { buyerId: buyer._id, batchId: batch._id, quantityKg: qty, pricePerKg: price, deliveryCharge: 100, totalPrice, phone: '01700000000', deliveryAddress: 'Mirpur 10', deliveryDistrict: 'Dhaka', status: status === 'open' ? 'confirmed' : status, paymentStatus: 'paid' } }, { upsert: true });
  await Payment.updateOne({ transactionId: `${_id}-0000` }, { $setOnInsert: { orderId: _id, buyerId: buyer._id, amount: totalPrice, status: 'VALID' } }, { upsert: true });
}
console.log('Seed complete');
await mongoose.disconnect();
