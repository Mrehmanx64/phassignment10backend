
import mongoose from 'mongoose';
import { auth } from '../src/config/auth.js';
import { User } from '../src/modules/users/user.model.js';
import { Crop } from '../src/modules/crops/crop.model.js';
import { Batch } from '../src/modules/batches/batch.model.js';
import { Order } from '../src/modules/orders/order.model.js';
import { Payment } from '../src/modules/payments/payment.model.js';

// demo accounts, also listed in the README; environment variables override them
const {
  ADMIN_EMAIL = 'admin@krishihaat.test',
  ADMIN_PASSWORD = 'admin123',
  OPERATOR_PASSWORD = 'barind123',
  PENDING_PASSWORD = 'pending123',
  BUYER_PASSWORD = 'buyer123'
} = process.env;

// images live in the client's public folder, so store full URLs
const asset = (path: string) => new URL(path, process.env.CLIENT_URL).href;

async function account(
  email: string,
  password: string,
  name: string,
  role: string,
  district: string,
  isVerified = false
) {
  const user = await User.findOne({ email: email.toLowerCase() });

  if (role === 'admin' && user && user.role !== 'admin') {
    throw new Error('ADMIN_EMAIL is already a normal account. Refusing to promote it.');
  }

  if (!user) {
    await auth.api.signUpEmail({
      body: {
        email,
        password,
        name,
        role,
        district,
        phone: '01700000000',
        address: district,
        ...(role === 'operator' && { farmName: `${name} Farm` })
      } as any
    });
  }

  return (await User.findOneAndUpdate(
    { email: email.toLowerCase() },
    { role, isVerified },
    { new: true }
  ))!;
}

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI!);

  await account(ADMIN_EMAIL!, ADMIN_PASSWORD!, 'Admin', 'admin', 'Dhaka');

  const demo = (n: string) => `${n}@krishihaat.test`;

  const ops = [
    await account(demo('barind'), OPERATOR_PASSWORD, 'Barind', 'operator', 'Rajshahi', true),
    await account(demo('uttor'), OPERATOR_PASSWORD, 'Uttor', 'operator', 'Dinajpur', true)
  ];

  await account(demo('pending'), PENDING_PASSWORD, 'Natun', 'operator', 'Natore');

  const buyers = [];

  for (let i = 1; i <= 5; i++) {
    buyers.push(
      await account(demo(`buyer${i}`), BUYER_PASSWORD, `Buyer ${i}`, 'user', 'Dhaka')
    );
  }

  // CROP DATA

  const names: [string, string, number][] = [
    ['Himsagar Mango', 'Fruit', 120],
    ['Langra Mango', 'Fruit', 105],
    ['Lychee', 'Fruit', 260],
    ['Chinigura Rice', 'Rice & Grain', 150],
    ['Sundarbans Honey', 'Honey & Dairy', 950],
    ['Freshwater Fish', 'Fish', 380],
    ['Seasonal Vegetables', 'Vegetable', 70],
    ['Red Chilli', 'Spice', 300]
  ];

  const cropImages = [
    '/images/mango.jpg',

    '/images/Langra Mango.jpg',

    '/images/lychee.jpg',

    '/images/Chinigura Rice.jpg',

    '/images/honey and dairy.jpg',

    '/images/Freshwater Fish.jpg',

    '/images/Seasonal Vegetables.jpg',

    '/images/Red Chilli.jpg'
  ];

  const crops = [];

  for (const [i, [name, category]] of names.entries()) {
    const crop = await Crop.findOneAndUpdate(
      { slug: name.toLowerCase().replace(/\s+/g, '-') },
      {
        $set: {
          name,
          category,
          season: 'Seasonal',
          description: `Fresh ${name}`,
          image: asset(cropImages[i])
        }
      },
      { upsert: true, new: true }
    );

    crops.push(crop!);
  }

  // BATCH DATA

  const states = [
    'open',
    'open',
    'open',
    'open',
    'open',
    'open',
    'open',
    'open',
    'dispatched',
    'delivered',
    'delivered',
    'cancelled'
  ];

  const districts = [
    'Rajshahi',
    'Chapainawabganj',
    'Dinajpur',
    'Rangpur',
    'Satkhira',
    'Khulna',
    'Bogura',
    'Pabna'
  ];

  for (const [i, status] of states.entries()) {
    const c = i % 8;
    const [name, , price] = names[c];

    const qty = status === 'cancelled' ? 0 : i === 2 ? 100 : 20;
    const totalKg = i === 2 ? 100 : 500;

    const title = `${districts[c]} ${name} lot ${i + 1}`;

    const batch = await Batch.findOneAndUpdate(
      { title },
      {
        $set: {
          image: asset(cropImages[c])
        },
        $setOnInsert: {
          operatorName: ops[i % 2].name,
          operatorEmail: ops[i % 2].email,
          farmName: ops[i % 2].farmName,
          cropId: crops[c]._id,
          cropName: name,
          category: names[c][1],
          description: `Grown in ${districts[c]}.`,
          district: districts[c],
          totalKg,
          availableKg: totalKg - qty,
          pricePerKg: price,
          minOrderKg: 5,
          deliveryCharge: 100,
          status,
          harvestDate: new Date(
            Date.now() + (status === 'open' ? 20 + i * 4 : -10) * 864e5
          )
        }
      },
      { upsert: true, new: true }
    );

    if (!qty) continue;

    const _id = new mongoose.Types.ObjectId(
      `5eed${String(i).padStart(20, '0')}`
    );

    const buyer = buyers[i % 5];
    const totalAmount = qty * price + 100;

    await Order.updateOne(
      { _id },
      {
        $set: {
          image: batch!.image
        },
        $setOnInsert: {
          batchId: batch!._id,
          batchTitle: title,
          cropName: name,
          harvestDate: batch!.harvestDate,
          operatorEmail: batch!.operatorEmail,
          farmName: batch!.farmName,
          buyerName: buyer.name,
          buyerEmail: buyer.email,
          tranId: `${_id}-0000`,
          quantityKg: qty,
          pricePerKg: price,
          deliveryCharge: 100,
          totalAmount,
          buyerPhone: '01700000000',
          deliveryAddress: 'Mirpur 10',
          deliveryDistrict: 'Dhaka',
          status: status === 'open' ? 'confirmed' : status,
          paymentStatus: 'paid'
        }
      },
      { upsert: true }
    );

    await Payment.updateOne(
      { tranId: `${_id}-0000` },
      {
        $setOnInsert: {
          orderId: _id,
          batchId: batch!._id,
          buyerEmail: buyer.email,
          operatorEmail: batch!.operatorEmail,
          cropName: name,
          valId: `seed-${i}`,
          amount: totalAmount,
          status: 'VALID'
        }
      },
      { upsert: true }
    );
  }

  console.log('Seed complete');
}

seed()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
