import express from 'express';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { randomInt } from 'node:crypto';
import { CATEGORIES, PRODUCTS, findProductById } from '../server/data/catalog.mjs';
import {
  BOOKING_SLOTS,
  NAKURU_DELIVERY_ZONES,
  SLOT_CAPACITY,
  calculateDeliveryFee,
  calculateWholesaleDiscount,
} from '../server/deliveryZones.mjs';

const TMP_STORE_PATH = '/tmp/newbrid-vercel-store.json';

function getTodayIso(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getInitialStore() {
  const now = new Date().toISOString();
  return {
    bookings: [
      {
        id: 1,
        bookingRef: 'NB-2026-1041',
        bookingType: 'pickup',
        customerName: 'Grace Wanjiku',
        phone: '0722 418 902',
        email: 'grace.wanjiku@example.ke',
        farmName: 'Lanet Highlands Dairy',
        locationZone: 'pinewood-industrial',
        locationZoneLabel: 'Pinewood & Nakuru Industrial Area',
        exactAddress: 'Self-collection at Pinewood Depot Loading Bay 1',
        preferredDate: getTodayIso(0),
        timeSlot: '09:30 - 10:30',
        consultTopic: '',
        speciesFocus: 'Dairy Cattle',
        herdSize: 14,
        items: [
          {
            productId: 'dairy-high-yield',
            productName: 'New Brid Super Dairy Meal (High Yield 18% CP)',
            packSize: '70 kg',
            quantity: 12,
            unitPriceKes: 2780,
            lineTotalKes: 33360,
            isBulkEligible: true,
          },
          {
            productId: 'maclick-super-dairy',
            productName: 'High-Yield Dairy Mineral Salt (Maclick Super Equivalent)',
            packSize: '10 kg',
            quantity: 2,
            unitPriceKes: 2050,
            lineTotalKes: 4100,
            isBulkEligible: false,
          },
        ],
        subtotalKes: 37460,
        deliveryFeeKes: 0,
        discountKes: 1873,
        totalKes: 35587,
        paymentPreference: 'M-Pesa Till on Pickup',
        notes: 'Include fresh mineral scoop chart.',
        status: 'Ready for Pickup',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 2,
        bookingRef: 'NB-2026-1042',
        bookingType: 'delivery',
        customerName: 'Peter Kiprop',
        phone: '0714 892 310',
        email: '',
        farmName: 'Kiprop Poultry & Kienyeji Farm',
        locationZone: 'njoro-egerton',
        locationZoneLabel: 'Njoro, Egerton & Ngata',
        exactAddress: 'Ngata Junction, 400m past primary gate',
        preferredDate: getTodayIso(1),
        timeSlot: 'Morning Window (08:00 - 12:00)',
        consultTopic: '',
        speciesFocus: 'Laying Hens',
        herdSize: 850,
        items: [
          {
            productId: 'layers-mash',
            productName: 'High-Peak Layers Mash (17% CP)',
            packSize: '70 kg',
            quantity: 22,
            unitPriceKes: 3680,
            lineTotalKes: 80960,
            isBulkEligible: true,
          },
        ],
        subtotalKes: 80960,
        deliveryFeeKes: 0,
        discountKes: 4048,
        totalKes: 76912,
        paymentPreference: 'M-Pesa Till on Dispatch',
        notes: 'Call driver on arrival at Ngata stage.',
        status: 'Confirmed',
        createdAt: now,
        updatedAt: now,
      },
    ],
    inquiries: [],
  };
}

let memoryStore = null;

function readStore() {
  if (!memoryStore) {
    try {
      if (existsSync(TMP_STORE_PATH)) {
        memoryStore = JSON.parse(readFileSync(TMP_STORE_PATH, 'utf8'));
      }
    } catch {
      memoryStore = null;
    }
    if (!memoryStore) {
      memoryStore = getInitialStore();
    }
  }
  return memoryStore;
}

function writeStore(store) {
  memoryStore = store;
  try {
    writeFileSync(TMP_STORE_PATH, JSON.stringify(store));
  } catch {
    // non-fatal on read-only environments
  }
}

function sanitizeDigits(phone) {
  return String(phone || '').replace(/\D/g, '').slice(-9);
}

function getSlots(date, bookingType) {
  const store = readStore();
  const type = BOOKING_SLOTS[bookingType] ? bookingType : 'pickup';
  const slots = BOOKING_SLOTS[type];
  const capacity = SLOT_CAPACITY[type] ?? 3;

  return slots.map((slot) => {
    const booked = store.bookings.filter(
      (b) =>
        b.preferredDate === date &&
        b.bookingType === type &&
        b.timeSlot === slot &&
        b.status !== 'Cancelled'
    ).length;
    const remaining = Math.max(0, capacity - booked);
    return { slot, capacity, booked, remaining, available: remaining > 0 };
  });
}

const app = express();
app.use(express.json({ limit: '1mb' }));

const router = express.Router();

router.get('/health', (_req, res) => {
  res.json({
    ok: true,
    runtime: 'vercel-serverless',
    service: 'New Brid Livestock Feeds & Agrovet API',
    location: 'Pinewood, Nakuru, Kenya',
    timestamp: new Date().toISOString(),
  });
});

router.get('/catalog', (req, res) => {
  const category = String(req.query.category || 'all').trim();
  const q = String(req.query.q || '').trim().toLowerCase();
  let items = PRODUCTS;
  if (category && category !== 'all') {
    items = items.filter((p) => p.category === category);
  }
  if (q) {
    items = items.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.species.toLowerCase().includes(q) ||
        p.shortDesc.toLowerCase().includes(q)
    );
  }
  res.json({
    categories: CATEGORIES,
    products: items,
    zones: NAKURU_DELIVERY_ZONES,
    slots: BOOKING_SLOTS,
  });
});

router.get('/slots', (req, res) => {
  const date = String(req.query.date || getTodayIso(1)).trim();
  const bookingType = String(req.query.bookingType || 'pickup').trim();
  res.json({ date, bookingType, slots: getSlots(date, bookingType) });
});

router.post('/quote-preview', (req, res) => {
  const rawItems = Array.isArray(req.body?.items) ? req.body.items : [];
  const bookingType = String(req.body?.bookingType || 'pickup');
  const locationZone = String(req.body?.locationZone || 'pinewood-industrial');

  const resolved = [];
  for (const raw of rawItems) {
    const product = findProductById(raw.productId);
    if (!product) continue;
    const pack = product.packOptions.find((o) => o.size === raw.packSize) || product.packOptions[0];
    const quantity = Math.max(1, Math.min(500, Math.floor(Number(raw.quantity) || 0)));
    resolved.push({
      productId: product.id,
      packSize: pack.size,
      quantity,
      unitPriceKes: pack.priceKes,
      lineTotalKes: pack.priceKes * quantity,
      isBulkEligible: Boolean(product.isBulkEligible),
    });
  }

  const subtotalKes = resolved.reduce((s, r) => s + r.lineTotalKes, 0);
  const discount = calculateWholesaleDiscount(resolved, subtotalKes);
  const totalBags = resolved.reduce((s, r) => s + r.quantity, 0);
  const deliveryFeeKes = bookingType === 'delivery' ? calculateDeliveryFee(locationZone, totalBags) : 0;
  const totalKes = Math.max(0, subtotalKes - discount.amountKes + deliveryFeeKes);

  res.json({
    subtotalKes,
    discountKes: discount.amountKes,
    discountTier: discount.tierLabel,
    deliveryFeeKes,
    totalKes,
    totalBags,
  });
});

router.get('/bookings', (req, res) => {
  const store = readStore();
  const q = String(req.query.q || '').trim().toLowerCase();
  const status = String(req.query.status || 'all');
  const bookingType = String(req.query.bookingType || 'all');

  let bookings = [...store.bookings].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  if (status !== 'all') bookings = bookings.filter((b) => b.status === status);
  if (bookingType !== 'all') bookings = bookings.filter((b) => b.bookingType === bookingType);
  if (q) {
    const qDigits = sanitizeDigits(q);
    bookings = bookings.filter(
      (b) =>
        b.bookingRef.toLowerCase().includes(q) ||
        b.customerName.toLowerCase().includes(q) ||
        (b.farmName || '').toLowerCase().includes(q) ||
        (qDigits.length >= 4 && sanitizeDigits(b.phone).includes(qDigits))
    );
  }
  res.json({ bookings });
});

router.post('/bookings', (req, res) => {
  const payload = req.body || {};
  const bookingType = String(payload.bookingType || '').trim();
  const customerName = String(payload.customerName || '').trim();
  const phone = String(payload.phone || '').trim();
  const preferredDate = String(payload.preferredDate || '').trim();
  const timeSlot = String(payload.timeSlot || '').trim();

  if (!BOOKING_SLOTS[bookingType]) {
    return res.status(400).json({ error: 'Invalid booking type selected.' });
  }
  if (customerName.length < 2) {
    return res.status(400).json({ error: 'Please enter customer full name.' });
  }
  if (sanitizeDigits(phone).length < 9) {
    return res.status(400).json({ error: 'Please enter a valid Kenyan phone number.' });
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(preferredDate) || !BOOKING_SLOTS[bookingType].includes(timeSlot)) {
    return res.status(400).json({ error: 'Please choose a valid preferred date and time slot.' });
  }

  const slotInfo = getSlots(preferredDate, bookingType).find((s) => s.slot === timeSlot);
  if (!slotInfo || !slotInfo.available) {
    return res.status(409).json({ error: `Slot "${timeSlot}" on ${preferredDate} is full.` });
  }

  const rawItems = Array.isArray(payload.items) ? payload.items : [];
  const resolvedItems = [];
  for (const raw of rawItems) {
    const product = findProductById(raw.productId);
    if (!product) continue;
    const pack = product.packOptions.find((o) => o.size === raw.packSize) || product.packOptions[0];
    const quantity = Math.max(1, Math.min(500, Math.floor(Number(raw.quantity) || 0)));
    resolvedItems.push({
      productId: product.id,
      productName: product.name,
      packSize: pack.size,
      quantity,
      unitPriceKes: pack.priceKes,
      lineTotalKes: pack.priceKes * quantity,
      isBulkEligible: Boolean(product.isBulkEligible),
    });
  }

  if ((bookingType === 'pickup' || bookingType === 'delivery') && resolvedItems.length === 0) {
    return res.status(400).json({ error: 'Please add at least one item to your booking.' });
  }

  const subtotalKes = resolvedItems.reduce((s, i) => s + i.lineTotalKes, 0);
  const discount = calculateWholesaleDiscount(resolvedItems, subtotalKes);
  const totalBags = resolvedItems.reduce((s, i) => s + i.quantity, 0);
  const locationZone = String(payload.locationZone || 'pinewood-industrial').trim();
  const deliveryFeeKes = bookingType === 'delivery' ? calculateDeliveryFee(locationZone, totalBags) : 0;
  const totalKes = Math.max(0, subtotalKes - discount.amountKes + deliveryFeeKes);
  const zoneObj = NAKURU_DELIVERY_ZONES.find((z) => z.id === locationZone);
  const now = new Date().toISOString();
  const store = readStore();
  const bookingRef = `NB-${new Date().getFullYear()}-${randomInt(2000, 9999)}`;

  const booking = {
    id: store.bookings.length + 1,
    bookingRef,
    bookingType,
    customerName,
    phone,
    email: String(payload.email || '').trim(),
    farmName: String(payload.farmName || '').trim(),
    locationZone,
    locationZoneLabel: zoneObj ? zoneObj.name : locationZone,
    exactAddress: String(payload.exactAddress || '').trim(),
    preferredDate,
    timeSlot,
    consultTopic: String(payload.consultTopic || '').trim(),
    speciesFocus: String(payload.speciesFocus || '').trim(),
    herdSize: Math.max(0, Math.floor(Number(payload.herdSize) || 0)),
    items: resolvedItems,
    subtotalKes,
    deliveryFeeKes,
    discountKes: discount.amountKes,
    totalKes,
    paymentPreference: String(payload.paymentPreference || 'Pay at Pinewood Counter'),
    notes: String(payload.notes || '').trim(),
    status: 'Confirmed',
    createdAt: now,
    updatedAt: now,
  };

  store.bookings.unshift(booking);
  writeStore(store);
  res.status(201).json({ booking, discountTier: discount.tierLabel });
});

router.patch('/bookings/:ref', (req, res) => {
  const store = readStore();
  const target = store.bookings.find((b) => b.bookingRef === req.params.ref);
  if (!target) {
    return res.status(404).json({ error: `Booking ${req.params.ref} was not found.` });
  }
  const patch = req.body || {};
  if (patch.status) target.status = patch.status;
  if (patch.preferredDate) target.preferredDate = patch.preferredDate;
  if (patch.timeSlot) target.timeSlot = patch.timeSlot;
  if (patch.notes !== undefined) target.notes = String(patch.notes);
  target.updatedAt = new Date().toISOString();
  writeStore(store);
  res.json({ booking: target });
});

router.post('/inquiries', (req, res) => {
  const payload = req.body || {};
  const name = String(payload.name || '').trim();
  const phone = String(payload.phone || '').trim();
  const message = String(payload.message || '').trim();
  if (name.length < 2 || sanitizeDigits(phone).length < 9 || message.length < 5) {
    return res.status(400).json({ error: 'Please fill in your name, valid phone, and message.' });
  }
  const store = readStore();
  const inquiry = {
    inquiry_ref: `INQ-${randomInt(10000, 99999)}`,
    inquiry_type: String(payload.inquiryType || 'general'),
    name,
    phone,
    email: String(payload.email || ''),
    organization: String(payload.organization || ''),
    zone: String(payload.zone || ''),
    estimated_tonnage: String(payload.estimatedTonnage || ''),
    message,
    status: 'Open',
    created_at: new Date().toISOString(),
  };
  store.inquiries.push(inquiry);
  writeStore(store);
  res.status(201).json({ inquiry });
});

app.use('/api', router);
app.use('/', router);

export default app;
