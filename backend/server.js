const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const multer = require('multer');
const { v2: cloudinary } = require('cloudinary');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const Razorpay = require('razorpay');
const crypto = require('crypto');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5005;

const dns = require("node:dns")
dns.setServers(['8.8.8.8', '8.8.4.4'])

// Razorpay Instance
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'rzp_live_TszYWkrVblEqQA',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'tHrMM07cPmc3CLEi9L8cfBYq'
});

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/karupram')
  .then(() => console.log('MongoDB Connected'))
  .catch(err => console.log(err));

// Models
const WeightVariantSchema = new mongoose.Schema({
  weight: { type: String, required: true },
  price: { type: Number, required: true },
  originalPrice: { type: Number }
}, { _id: false });

const ProductSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  originalPrice: { type: Number },
  image: { type: String, required: true },
  bulletPoints: { type: [String], default: [] },
  weightVariants: { type: [WeightVariantSchema], default: [] },
  religion: {
    type: String,
    enum: ['hindu', 'muslim', 'christian', 'all'],
    default: 'hindu',
    lowercase: true,
    trim: true
  }
});
const Product = mongoose.model('Product', ProductSchema);

const OrderSchema = new mongoose.Schema({
  customer: {
    name: String,
    email: String,
    phone: String,
    address: String,
    landmark: String,
    pincode: String
  },
  items: Array,
  subtotal: Number,
  deliveryCharge: { type: Number, default: 0 },
  totalAmount: Number,
  customerId: String,
  couponCode: String,
  razorpayOrderId: String,
  paymentId: String,
  paymentMethod: { type: String, default: 'Online' },
  status: { type: String, default: 'Pending' },
  createdAt: { type: Date, default: Date.now }
});
const Order = mongoose.model('Order', OrderSchema);

const PriceSchema = new mongoose.Schema({
  title: { type: String, required: true },
  amount: { type: String, required: true },
  description: { type: String },
  image: { type: String }
});
const PriceList = mongoose.model('PriceList', PriceSchema);

const ParticipateProductSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  originalPrice: { type: Number },
  image: { type: String, required: true },
  updatedAt: { type: Date, default: Date.now }
});
const ParticipateProduct = mongoose.model('ParticipateProduct', ParticipateProductSchema);

const GiftOptionSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, unique: true },
  image: { type: String, default: '' },
  price: { type: Number },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});
const GiftOption = mongoose.model('GiftOption', GiftOptionSchema);

const GiftClaimSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  phone: { type: String, required: true, trim: true },
  couponCode: { type: String, trim: true, unique: true, sparse: true },
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, unique: true },
  gift: { type: String, required: true, trim: true },
  status: {
    type: String,
    enum: ['Pending', 'Approved', 'Delivered', 'Rejected'],
    default: 'Pending'
  },
  createdAt: { type: Date, default: Date.now }
});
const GiftClaim = mongoose.model('GiftClaim', GiftClaimSchema);

const AnnouncementSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  message: { type: String, required: true, trim: true },
  image: { type: String, default: '' },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});
const Announcement = mongoose.model('Announcement', AnnouncementSchema);

const DeliverySettingSchema = new mongoose.Schema({
  deliveryCharge: { type: Number, default: 0 },
  updatedAt: { type: Date, default: Date.now }
});
const DeliverySetting = mongoose.model('DeliverySetting', DeliverySettingSchema);

// Admin Login Route
app.post('/api/admin/login', (req, res) => {
  const { email, password } = req.body;
  if (email === process.env.ADMIN_EMAIL && password === process.env.ADMIN_PASSWORD) {
    res.json({ success: true, token: 'fake-jwt-token-123' });
  } else {
    res.status(401).json({ success: false, message: 'Invalid credentials' });
  }
});

// Cloudinary & Multer Config
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'karupram_products',
    allowedFormats: ['jpg', 'png', 'jpeg', 'webp']
  }
});
const upload = multer({ storage: storage });

// Image Upload Route
app.post('/api/upload', upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No image uploaded' });
  }
  res.json({ imageUrl: req.file.path });
});

// Products Routes
const ALLOWED_RELIGIONS = ['hindu', 'muslim', 'christian', 'all'];
const normalizeReligion = (value) => {
  const normalized = String(value || '').trim().toLowerCase();
  return ALLOWED_RELIGIONS.includes(normalized) ? normalized : 'hindu';
};

app.get('/api/products', async (req, res) => {
  try {
    const requested = String(req.query.religion || '').trim().toLowerCase();
    let filter = {};
    if (requested === 'hindu') {
      filter = {
        $or: [
          { religion: 'hindu' },
          { religion: 'all' },
          { religion: { $exists: false } },
          { religion: null },
          { religion: '' }
        ]
      };
    } else if (requested === 'muslim' || requested === 'christian') {
      filter = {
        $or: [
          { religion: requested },
          { religion: 'all' }
        ]
      };
    }
    const products = await Product.find(filter);
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/products', async (req, res) => {
  try {
    const payload = {
      ...req.body,
      religion: normalizeReligion(req.body.religion)
    };
    const newProduct = new Product(payload);
    await newProduct.save();
    res.status(201).json(newProduct);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.put('/api/products/:id', async (req, res) => {
  try {
    const payload = {
      ...req.body,
      ...(req.body.religion !== undefined ? { religion: normalizeReligion(req.body.religion) } : {})
    };
    const updatedProduct = await Product.findByIdAndUpdate(req.params.id, payload, { new: true });
    res.json(updatedProduct);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete('/api/products/:id', async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: 'Product deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Orders Routes
app.get('/api/orders', async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Helpers for Customer ID and Coupon Code
const COUPON_MIN_ORDER_AMOUNT = 350;
const generateCustomerId = () => Math.floor(1000000 + Math.random() * 9000000).toString();
const generateCouponCode = () => {
  const letters = 'abcdefghijklmnopqrstuvwxyz';
  const digits = '0123456789';
  let res = '';
  for (let i = 0; i < 7; i++) res += letters.charAt(Math.floor(Math.random() * letters.length));
  for (let i = 0; i < 3; i++) res += digits.charAt(Math.floor(Math.random() * digits.length));
  return res;
};

app.post('/api/orders', async (req, res) => {
  try {
    const orderData = { ...req.body };
    if (!orderData.customerId) {
      orderData.customerId = generateCustomerId();
    }
    const orderTotal = Number(orderData.totalAmount) || 0;
    if (orderTotal >= COUPON_MIN_ORDER_AMOUNT) {
      if (!orderData.couponCode) {
        orderData.couponCode = generateCouponCode();
      }
    } else {
      delete orderData.couponCode;
    }
    const newOrder = new Order(orderData);
    await newOrder.save();
    res.status(201).json(newOrder);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.put('/api/orders/:id', async (req, res) => {
  try {
    const updatedOrder = await Order.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updatedOrder);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete('/api/orders/:id', async (req, res) => {
  try {
    await Order.findByIdAndDelete(req.params.id);
    res.json({ message: 'Order deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Razorpay Key Route
app.get('/api/payment/key', (req, res) => {
  res.json({ keyId: process.env.RAZORPAY_KEY_ID || 'rzp_live_TV7hXMB718NUCg' });
});

// Razorpay Create Order Route
app.post('/api/payment/create-order', async (req, res) => {
  try {
    const { amount } = req.body;
    if (!amount || Number(amount) <= 0) {
      return res.status(400).json({ error: 'Valid amount is required' });
    }

    const options = {
      amount: Math.round(Number(amount) * 100), // amount in paise
      currency: 'INR',
      receipt: `receipt_${Date.now()}`
    };

    const order = await razorpay.orders.create(options);
    res.json({
      success: true,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.RAZORPAY_KEY_ID || 'rzp_live_TV7hXMB718NUCg'
    });
  } catch (err) {
    console.error('Razorpay create order error:', err);
    res.status(500).json({ error: err.message || 'Failed to create Razorpay order' });
  }
});

// Razorpay Verify Payment Route
app.post('/api/payment/verify', async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderData } = req.body;

    if (!razorpay_payment_id) {
      return res.status(400).json({ error: 'Payment ID is required' });
    }

    // Verify signature if both order_id and signature are present
    if (razorpay_order_id && razorpay_signature) {
      const generatedSignature = crypto
        .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || 'tHrMM07cPmc3CLEi9L8cfBYq')
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest('hex');

      if (generatedSignature !== razorpay_signature) {
        return res.status(400).json({ success: false, message: 'Invalid payment signature' });
      }
    }

    // Save order in database (coupon only for orders >= ₹350)
    const orderTotal = Number(orderData?.totalAmount) || 0;
    const couponCode = orderTotal >= COUPON_MIN_ORDER_AMOUNT
      ? (orderData?.couponCode || generateCouponCode())
      : undefined;

    const newOrder = new Order({
      customer: orderData?.customer,
      items: orderData?.items,
      subtotal: orderData?.subtotal !== undefined ? Number(orderData.subtotal) : orderTotal,
      deliveryCharge: orderData?.deliveryCharge !== undefined ? Number(orderData.deliveryCharge) : 0,
      totalAmount: orderData?.totalAmount,
      customerId: orderData?.customerId || generateCustomerId(),
      ...(couponCode ? { couponCode } : {}),
      razorpayOrderId: razorpay_order_id || '',
      paymentId: razorpay_payment_id,
      paymentMethod: orderData?.paymentMethod || 'Online (Razorpay)',
      status: 'Paid'
    });

    await newOrder.save();
    res.status(201).json({ success: true, message: 'Payment verified and order saved', order: newOrder });
  } catch (err) {
    console.error('Razorpay verify error:', err);
    res.status(500).json({ error: err.message || 'Payment verification failed' });
  }
});

// Price List Routes
app.get('/api/prices', async (req, res) => {
  try {
    const prices = await PriceList.find();
    res.json(prices);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/prices', async (req, res) => {
  try {
    const newPrice = new PriceList(req.body);
    await newPrice.save();
    res.status(201).json(newPrice);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.put('/api/prices/:id', async (req, res) => {
  try {
    const updatedPrice = await PriceList.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updatedPrice);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete('/api/prices/:id', async (req, res) => {
  try {
    await PriceList.findByIdAndDelete(req.params.id);
    res.json({ message: 'Price deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Participate Product Routes
app.get('/api/participate-product', async (req, res) => {
  try {
    let product = await ParticipateProduct.findOne();
    if (!product) {
      product = await ParticipateProduct.create({
        name: "Vedha Festival Special Pooja Camphor Combo Pack",
        description: "100% Pure, soot-free aromatic Bhimseni & round camphor tablets with 1 Official Contest Entry Ticket.",
        price: 150,
        originalPrice: 250,
        image: "https://images.unsplash.com/photo-1620062839958-86d5e06263cb?q=80&w=600&auto=format&fit=crop"
      });
    }
    res.json(product);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/participate-product', async (req, res) => {
  try {
    const { name, description, price, originalPrice, image } = req.body;
    let product = await ParticipateProduct.findOne();
    if (product) {
      product.name = name;
      product.description = description;
      product.price = Number(price);
      product.originalPrice = originalPrice ? Number(originalPrice) : undefined;
      product.image = image;
      product.updatedAt = new Date();
      await product.save();
    } else {
      product = new ParticipateProduct({
        name,
        description,
        price: Number(price),
        originalPrice: originalPrice ? Number(originalPrice) : undefined,
        image
      });
      await product.save();
    }
    res.json(product);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Gift Options Routes (Admin-customizable dropdown)
app.get('/api/gifts', async (req, res) => {
  try {
    const filter = req.query.all === 'true' ? {} : { isActive: true };
    const gifts = await GiftOption.find(filter).sort({ createdAt: 1 });
    res.json(gifts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/gifts', async (req, res) => {
  try {
    const name = String(req.body.name || '').trim();
    if (!name) {
      return res.status(400).json({ error: 'Gift name is required' });
    }
    const rawPrice = req.body.price;
    const parsedPrice = rawPrice !== '' && rawPrice !== undefined && rawPrice !== null
      ? Number(rawPrice)
      : undefined;

    const newGift = new GiftOption({
      name,
      image: String(req.body.image || '').trim(),
      ...(parsedPrice !== undefined && !Number.isNaN(parsedPrice) ? { price: parsedPrice } : {}),
      isActive: req.body.isActive !== undefined ? Boolean(req.body.isActive) : true
    });
    await newGift.save();
    res.status(201).json(newGift);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ error: 'This gift option already exists' });
    }
    res.status(400).json({ error: err.message });
  }
});

app.put('/api/gifts/:id', async (req, res) => {
  try {
    const update = {};
    if (req.body.name !== undefined) {
      const trimmed = String(req.body.name).trim();
      if (!trimmed) return res.status(400).json({ error: 'Gift name cannot be empty' });
      update.name = trimmed;
    }
    if (req.body.image !== undefined) {
      update.image = String(req.body.image).trim();
    }
    if (req.body.price !== undefined) {
      update.price = req.body.price === '' || req.body.price === null
        ? undefined
        : Number(req.body.price);
    }
    if (req.body.isActive !== undefined) {
      update.isActive = Boolean(req.body.isActive);
    }
    const updated = await GiftOption.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!updated) return res.status(404).json({ error: 'Gift option not found' });
    res.json(updated);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ error: 'This gift option already exists' });
    }
    res.status(400).json({ error: err.message });
  }
});

app.delete('/api/gifts/:id', async (req, res) => {
  try {
    await GiftOption.findByIdAndDelete(req.params.id);
    res.json({ message: 'Gift option deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Gift Claim Routes
app.get('/api/gift-claims', async (req, res) => {
  try {
    const claims = await GiftClaim.find().sort({ createdAt: -1 });
    res.json(claims);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/gift-claims', async (req, res) => {
  try {
    const name = String(req.body.name || '').trim();
    const phone = String(req.body.phone || '').trim();
    const couponCode = String(req.body.couponCode || '').trim();
    const gift = String(req.body.gift || '').trim();

    if (!name || !phone || !couponCode || !gift) {
      return res.status(400).json({
        error: 'Name, Phone, Coupon Code, and Gift are required.'
      });
    }

    const escaped = couponCode.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const order = await Order.findOne({ couponCode: { $regex: new RegExp(`^${escaped}$`, 'i') } });
    if (!order) {
      return res.status(404).json({ error: 'No order found for this Coupon Code.' });
    }

    const existingClaim = await GiftClaim.findOne({
      $or: [{ orderId: order._id }, { couponCode: order.couponCode }]
    });
    if (existingClaim) {
      return res.status(409).json({ error: 'A gift has already been claimed with this Coupon Code.' });
    }

    const claim = new GiftClaim({
      name,
      phone,
      couponCode: order.couponCode,
      orderId: order._id,
      gift
    });
    await claim.save();
    res.status(201).json({ success: true, message: 'Gift claim submitted successfully!', claim });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: 'A gift has already been claimed with this Coupon Code.' });
    }
    res.status(400).json({ error: err.message });
  }
});

app.patch('/api/gift-claims/:id', async (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ['Pending', 'Approved', 'Delivered', 'Rejected'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ error: 'Invalid claim status' });
    }
    const updated = await GiftClaim.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!updated) return res.status(404).json({ error: 'Gift claim not found' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Announcement Routes
app.get('/api/announcements', async (req, res) => {
  try {
    const filter = req.query.all === 'true' ? {} : { isActive: true };
    const list = await Announcement.find(filter).sort({ createdAt: -1 });
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/announcements', async (req, res) => {
  try {
    const title = String(req.body.title || '').trim();
    const message = String(req.body.message || '').trim();
    if (!title || !message) {
      return res.status(400).json({ error: 'Title and message are required.' });
    }
    const created = new Announcement({
      title,
      message,
      image: String(req.body.image || '').trim(),
      isActive: req.body.isActive !== undefined ? Boolean(req.body.isActive) : true
    });
    await created.save();
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.put('/api/announcements/:id', async (req, res) => {
  try {
    const update = {};
    if (req.body.title !== undefined) {
      const title = String(req.body.title).trim();
      if (!title) return res.status(400).json({ error: 'Title cannot be empty.' });
      update.title = title;
    }
    if (req.body.message !== undefined) {
      const message = String(req.body.message).trim();
      if (!message) return res.status(400).json({ error: 'Message cannot be empty.' });
      update.message = message;
    }
    if (req.body.image !== undefined) {
      update.image = String(req.body.image).trim();
    }
    if (req.body.isActive !== undefined) {
      update.isActive = Boolean(req.body.isActive);
    }
    const updated = await Announcement.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!updated) return res.status(404).json({ error: 'Announcement not found' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete('/api/announcements/:id', async (req, res) => {
  try {
    await Announcement.findByIdAndDelete(req.params.id);
    res.json({ message: 'Announcement deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delivery Charge Settings Routes
app.get('/api/settings/delivery', async (req, res) => {
  try {
    let setting = await DeliverySetting.findOne();
    if (!setting) {
      setting = await DeliverySetting.create({ deliveryCharge: 0 });
    }
    res.json({ deliveryCharge: Number(setting.deliveryCharge) || 0 });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/settings/delivery', async (req, res) => {
  try {
    const parsed = Number(req.body.deliveryCharge);
    if (Number.isNaN(parsed) || parsed < 0) {
      return res.status(400).json({ error: 'Delivery charge must be a non-negative number.' });
    }
    let setting = await DeliverySetting.findOne();
    if (setting) {
      setting.deliveryCharge = parsed;
      setting.updatedAt = new Date();
      await setting.save();
    } else {
      setting = await DeliverySetting.create({ deliveryCharge: parsed });
    }
    res.json({ success: true, deliveryCharge: setting.deliveryCharge });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Seed Initial Products if empty
const seedProducts = async () => {
  const count = await Product.countDocuments();
  if (count === 0) {
    await Product.insertMany([
      {
        name: "Vedha Premium Camphor Tablets",
        description: "100g pack of pure, round camphor tablets. Ideal for daily pooja.",
        price: 120,
        originalPrice: 150,
        image: "https://images.unsplash.com/photo-1620062839958-86d5e06263cb?q=80&w=400&auto=format&fit=crop"
      },
      {
        name: "Vedha Jumbo Camphor",
        description: "250g pack of large camphor blocks for special occasions and homams.",
        price: 280,
        originalPrice: 350,
        image: "https://images.unsplash.com/photo-1601006596160-59a61350a8a6?q=80&w=400&auto=format&fit=crop"
      },
      {
        name: "Vedha Bhimseni Camphor",
        description: "50g premium irregular crystals of Bhimseni Kapoor for aromatic diffusion.",
        price: 180,
        originalPrice: 220,
        image: "https://images.unsplash.com/photo-1596433809252-260c27459d1a?q=80&w=400&auto=format&fit=crop"
      }
    ]);
    console.log("Seeded initial products");
  }
};

mongoose.connection.once('open', seedProducts);

// Start Server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
