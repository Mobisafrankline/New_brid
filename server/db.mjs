import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { randomInt } from 'node:crypto';
import { PRODUCTS, findProductById } from './data/catalog.mjs';
import {
  BOOKING_SLOTS,
  NAKURU_DELIVERY_ZONES,
  SLOT_CAPACITY,
  calculateDeliveryFee,
  calculateWholesaleDiscount,
} from './deliveryZones.mjs';

const DEFAULT_DB_PATH = resolve(process.cwd(), 'data', 'newbrid.sqlite');

export function createDatabase(dbPath = process.env.DB_PATH || DEFAULT_DB_PATH) {
  if (dbPath !== ':memory:') {
    mkdirSync(dirname(dbPath), { recursive: true });
  }

  const db = new DatabaseSync(dbPath);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      booking_ref TEXT UNIQUE NOT NULL,
      booking_type TEXT NOT NULL,
      customer_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT DEFAULT '',
      farm_name TEXT DEFAULT '',
      location_zone TEXT NOT NULL,
      exact_address TEXT DEFAULT '',
      preferred_date TEXT NOT NULL,
      time_slot TEXT NOT NULL,
      consult_topic TEXT DEFAULT '',
      species_focus TEXT DEFAULT '',
      herd_size INTEGER DEFAULT 0,
      items_json TEXT NOT NULL,
      subtotal_kes INTEGER NOT NULL,
      delivery_fee_kes INTEGER NOT NULL,
      discount_kes INTEGER NOT NULL,
      total_kes INTEGER NOT NULL,
      payment_preference TEXT NOT NULL,
      notes TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'Confirmed',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_bookings_date_slot
      ON bookings(preferred_date, booking_type, time_slot, status);
    CREATE INDEX IF NOT EXISTS idx_bookings_phone
      ON bookings(phone);

    CREATE TABLE IF NOT EXISTS inquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      inquiry_ref TEXT UNIQUE NOT NULL,
      inquiry_type TEXT NOT NULL,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT DEFAULT '',
      organization TEXT DEFAULT '',
      zone TEXT DEFAULT '',
      estimated_tonnage TEXT DEFAULT '',
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Open',
      created_at TEXT NOT NULL
    );
  `);

  seedInitialBookings(db);
  return db;
}

function getLocalIsoDate(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function seedInitialBookings(db) {
  const countRow = db.prepare('SELECT COUNT(*) as total FROM bookings').get();
  if (countRow && countRow.total > 0) return;

  const today = getLocalIsoDate(0);
  const tomorrow = getLocalIsoDate(1);
  const now = new Date().toISOString();

  const samples = [
    {
      booking_ref: 'NB-2026-1041',
      booking_type: 'pickup',
      customer_name: 'Grace Wanjiku',
      phone: '0722 418 902',
      email: 'grace.wanjiku@example.ke',
      farm_name: 'Lanet Highlands Dairy',
      location_zone: 'pinewood-industrial',
      exact_address: 'Self-collection at Pinewood Depot Loading Bay 1',
      preferred_date: today,
      time_slot: '09:30 - 10:30',
      consult_topic: '',
      species_focus: 'Dairy Cattle',
      herd_size: 14,
      items_json: JSON.stringify([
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
      ]),
      subtotal_kes: 37460,
      delivery_fee_kes: 0,
      discount_kes: 1873,
      total_kes: 35587,
      payment_preference: 'M-Pesa Till on Pickup',
      notes: 'Include fresh mineral scoop chart.',
      status: 'Ready for Pickup',
    },
    {
      booking_ref: 'NB-2026-1042',
      booking_type: 'delivery',
      customer_name: 'Peter Kiprop',
      phone: '0714 892 310',
      email: '',
      farm_name: 'Kiprop Poultry & Kienyeji Farm',
      location_zone: 'njoro-egerton',
      exact_address: 'Ngata Junction, 400m past primary gate',
      preferred_date: tomorrow,
      time_slot: 'Morning Window (08:00 - 12:00)',
      consult_topic: '',
      species_focus: 'Laying Hens',
      herd_size: 850,
      items_json: JSON.stringify([
        {
          productId: 'layers-mash',
          productName: 'High-Peak Layers Mash (17% CP)',
          packSize: '70 kg',
          quantity: 22,
          unitPriceKes: 3680,
          lineTotalKes: 80960,
          isBulkEligible: true,
        },
      ]),
      subtotal_kes: 80960,
      delivery_fee_kes: 0,
      discount_kes: 4048,
      total_kes: 76912,
      payment_preference: 'M-Pesa Till on Dispatch',
      notes: 'Call driver on arrival at Ngata stage.',
      status: 'Confirmed',
    },
    {
      booking_ref: 'NB-2026-1043',
      booking_type: 'vet-consult',
      customer_name: 'Samuel Mutua',
      phone: '0733 650 119',
      email: 'mutua.farm@example.ke',
      farm_name: 'Bahati Ridge Zero-Grazing',
      location_zone: 'bahati-mailisita-kabarak',
      exact_address: 'In-shop Pinewood Consultation Desk',
      preferred_date: tomorrow,
      time_slot: '10:30 - 11:30',
      consult_topic: 'Dairy Ration Optimization & Silage Balancing',
      species_focus: 'Dairy Cattle',
      herd_size: 9,
      items_json: JSON.stringify([]),
      subtotal_kes: 0,
      delivery_fee_kes: 0,
      discount_kes: 0,
      total_kes: 0,
      payment_preference: 'Complimentary Nutrition Audit',
      notes: 'Bringing current maize silage sample for moisture & ration check.',
      status: 'Confirmed',
    },
  ];

  const stmt = db.prepare(`
    INSERT INTO bookings (
      booking_ref, booking_type, customer_name, phone, email, farm_name,
      location_zone, exact_address, preferred_date, time_slot, consult_topic,
      species_focus, herd_size, items_json, subtotal_kes, delivery_fee_kes,
      discount_kes, total_kes, payment_preference, notes, status, created_at, updated_at
    ) VALUES (
      @booking_ref, @booking_type, @customer_name, @phone, @email, @farm_name,
      @location_zone, @exact_address, @preferred_date, @time_slot, @consult_topic,
      @species_focus, @herd_size, @items_json, @subtotal_kes, @delivery_fee_kes,
      @discount_kes, @total_kes, @payment_preference, @notes, @status, @created_at, @updated_at
    )
  `);

  for (const row of samples) {
    stmt.run({ ...row, created_at: now, updated_at: now });
  }
}

export function normalizePhone(phone) {
  return String(phone || '').replace(/\s+/g, ' ').trim();
}

export function sanitizeDigits(phone) {
  return String(phone || '').replace(/\D/g, '').slice(-9);
}

export function getSlotAvailability(db, preferredDate, bookingType) {
  const validTypes = Object.keys(BOOKING_SLOTS);
  const type = validTypes.includes(bookingType) ? bookingType : 'pickup';
  const slots = BOOKING_SLOTS[type];
  const capacity = SLOT_CAPACITY[type] ?? 3;

  const counts = db
    .prepare(
      `SELECT time_slot, COUNT(*) as booked
       FROM bookings
       WHERE preferred_date = ? AND booking_type = ? AND status != 'Cancelled'
       GROUP BY time_slot`
    )
    .all(preferredDate, type);

  const countMap = new Map(counts.map((c) => [c.time_slot, Number(c.booked)]));
  return slots.map((slot) => {
    const booked = countMap.get(slot) || 0;
    const remaining = Math.max(0, capacity - booked);
    return {
      slot,
      capacity,
      booked,
      remaining,
      available: remaining > 0,
    };
  });
}

function generateBookingRef(db) {
  const year = new Date().getFullYear();
  for (let i = 0; i < 20; i++) {
    const num = randomInt(2000, 9999);
    const ref = `NB-${year}-${num}`;
    const exists = db.prepare('SELECT 1 FROM bookings WHERE booking_ref = ?').get(ref);
    if (!exists) return ref;
  }
  return `NB-${year}-${Date.now().toString().slice(-5)}`;
}

export function formatBookingRow(row) {
  if (!row) return null;
  let items = [];
  try {
    items = JSON.parse(row.items_json || '[]');
  } catch {
    items = [];
  }
  const zoneObj = NAKURU_DELIVERY_ZONES.find((z) => z.id === row.location_zone);
  return {
    id: row.id,
    bookingRef: row.booking_ref,
    bookingType: row.booking_type,
    customerName: row.customer_name,
    phone: row.phone,
    email: row.email,
    farmName: row.farm_name,
    locationZone: row.location_zone,
    locationZoneLabel: zoneObj ? zoneObj.name : row.location_zone,
    exactAddress: row.exact_address,
    preferredDate: row.preferred_date,
    timeSlot: row.time_slot,
    consultTopic: row.consult_topic,
    speciesFocus: row.species_focus,
    herdSize: row.herd_size,
    items,
    subtotalKes: row.subtotal_kes,
    deliveryFeeKes: row.delivery_fee_kes,
    discountKes: row.discount_kes,
    totalKes: row.total_kes,
    paymentPreference: row.payment_preference,
    notes: row.notes,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function createBooking(db, payload) {
  const bookingType = String(payload.bookingType || '').trim();
  if (!Object.keys(BOOKING_SLOTS).includes(bookingType)) {
    const err = new Error('Invalid booking type selected.');
    err.statusCode = 400;
    throw err;
  }

  const customerName = String(payload.customerName || '').trim();
  const phone = normalizePhone(payload.phone);
  const preferredDate = String(payload.preferredDate || '').trim();
  const timeSlot = String(payload.timeSlot || '').trim();

  if (customerName.length < 2) {
    const err = new Error('Please enter customer full name (at least 2 characters).');
    err.statusCode = 400;
    throw err;
  }
  if (sanitizeDigits(phone).length < 9) {
    const err = new Error('Please provide a valid Kenyan phone number (e.g. 0712 345 678).');
    err.statusCode = 400;
    throw err;
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(preferredDate)) {
    const err = new Error('Please choose a valid preferred date (YYYY-MM-DD).');
    err.statusCode = 400;
    throw err;
  }
  if (!BOOKING_SLOTS[bookingType].includes(timeSlot)) {
    const err = new Error('Selected time slot is invalid for this booking type.');
    err.statusCode = 400;
    throw err;
  }

  // Check slot availability
  const availability = getSlotAvailability(db, preferredDate, bookingType);
  const slotInfo = availability.find((s) => s.slot === timeSlot);
  if (!slotInfo || !slotInfo.available) {
    const err = new Error(`The slot "${timeSlot}" on ${preferredDate} is fully booked. Please select another window.`);
    err.statusCode = 409;
    throw err;
  }

  // Authoritative item pricing resolution
  const rawItems = Array.isArray(payload.items) ? payload.items : [];
  const resolvedItems = [];

  for (const raw of rawItems) {
    const product = findProductById(raw.productId);
    if (!product) {
      const err = new Error(`Unknown product referenced: ${raw.productId}`);
      err.statusCode = 400;
      throw err;
    }
    const pack = product.packOptions.find((o) => o.size === raw.packSize) || product.packOptions[0];
    const quantity = Math.max(1, Math.min(500, Math.floor(Number(raw.quantity) || 0)));
    if (quantity < 1) continue;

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
    const err = new Error('Please select at least one feed or agrovet item for pickup or delivery booking.');
    err.statusCode = 400;
    throw err;
  }

  const subtotalKes = resolvedItems.reduce((sum, item) => sum + item.lineTotalKes, 0);
  const discountInfo = calculateWholesaleDiscount(resolvedItems, subtotalKes);
  const totalBags = resolvedItems.reduce((sum, item) => sum + item.quantity, 0);
  const locationZone = String(payload.locationZone || 'pinewood-industrial').trim();
  const deliveryFeeKes = bookingType === 'delivery' ? calculateDeliveryFee(locationZone, totalBags) : 0;
  const totalKes = Math.max(0, subtotalKes - discountInfo.amountKes + deliveryFeeKes);

  const bookingRef = generateBookingRef(db);
  const now = new Date().toISOString();

  const record = {
    booking_ref: bookingRef,
    booking_type: bookingType,
    customer_name: customerName,
    phone,
    email: String(payload.email || '').trim(),
    farm_name: String(payload.farmName || '').trim(),
    location_zone: locationZone,
    exact_address: String(payload.exactAddress || '').trim(),
    preferred_date: preferredDate,
    time_slot: timeSlot,
    consult_topic: String(payload.consultTopic || '').trim(),
    species_focus: String(payload.speciesFocus || '').trim(),
    herd_size: Math.max(0, Math.floor(Number(payload.herdSize) || 0)),
    items_json: JSON.stringify(resolvedItems),
    subtotal_kes: subtotalKes,
    delivery_fee_kes: deliveryFeeKes,
    discount_kes: discountInfo.amountKes,
    total_kes: totalKes,
    payment_preference: String(payload.paymentPreference || 'Pay at Pinewood Counter').trim(),
    notes: String(payload.notes || '').trim(),
    status: 'Confirmed',
    created_at: now,
    updated_at: now,
  };

  db.prepare(`
    INSERT INTO bookings (
      booking_ref, booking_type, customer_name, phone, email, farm_name,
      location_zone, exact_address, preferred_date, time_slot, consult_topic,
      species_focus, herd_size, items_json, subtotal_kes, delivery_fee_kes,
      discount_kes, total_kes, payment_preference, notes, status, created_at, updated_at
    ) VALUES (
      @booking_ref, @booking_type, @customer_name, @phone, @email, @farm_name,
      @location_zone, @exact_address, @preferred_date, @time_slot, @consult_topic,
      @species_focus, @herd_size, @items_json, @subtotal_kes, @delivery_fee_kes,
      @discount_kes, @total_kes, @payment_preference, @notes, @status, @created_at, @updated_at
    )
  `).run(record);

  const created = db.prepare('SELECT * FROM bookings WHERE booking_ref = ?').get(bookingRef);
  return {
    booking: formatBookingRow(created),
    discountTier: discountInfo.tierLabel,
  };
}

export function listBookings(db, query = {}) {
  const { q, status, bookingType } = query;
  const rows = db.prepare('SELECT * FROM bookings ORDER BY created_at DESC LIMIT 100').all();
  let formatted = rows.map(formatBookingRow);

  if (status && status !== 'all') {
    formatted = formatted.filter((b) => b.status === status);
  }
  if (bookingType && bookingType !== 'all') {
    formatted = formatted.filter((b) => b.bookingType === bookingType);
  }
  if (q && String(q).trim()) {
    const term = String(q).trim().toLowerCase();
    const termDigits = sanitizeDigits(term);
    formatted = formatted.filter((b) => {
      const refMatch = b.bookingRef.toLowerCase().includes(term);
      const nameMatch = b.customerName.toLowerCase().includes(term);
      const farmMatch = b.farmName.toLowerCase().includes(term);
      const phoneMatch = termDigits.length >= 4 && sanitizeDigits(b.phone).includes(termDigits);
      return refMatch || nameMatch || farmMatch || phoneMatch;
    });
  }
  return formatted;
}

const VALID_STATUSES = [
  'Confirmed',
  'Preparing',
  'Ready for Pickup',
  'Out for Delivery',
  'Completed',
  'Cancelled',
];

export function updateBooking(db, bookingRef, patch = {}) {
  const existing = db.prepare('SELECT * FROM bookings WHERE booking_ref = ?').get(bookingRef);
  if (!existing) {
    const err = new Error(`Booking ${bookingRef} was not found.`);
    err.statusCode = 404;
    throw err;
  }

  let nextStatus = existing.status;
  if (patch.status !== undefined) {
    if (!VALID_STATUSES.includes(patch.status)) {
      const err = new Error('Invalid status update.');
      err.statusCode = 400;
      throw err;
    }
    nextStatus = patch.status;
  }

  const nextDate = patch.preferredDate ? String(patch.preferredDate).trim() : existing.preferred_date;
  const nextSlot = patch.timeSlot ? String(patch.timeSlot).trim() : existing.time_slot;

  if (patch.preferredDate || patch.timeSlot) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(nextDate)) {
      const err = new Error('Invalid preferred date format.');
      err.statusCode = 400;
      throw err;
    }
    const allowedSlots = BOOKING_SLOTS[existing.booking_type] || [];
    if (!allowedSlots.includes(nextSlot)) {
      const err = new Error('Invalid time slot for this booking type.');
      err.statusCode = 400;
      throw err;
    }
    if (nextDate !== existing.preferred_date || nextSlot !== existing.time_slot) {
      const availability = getSlotAvailability(db, nextDate, existing.booking_type);
      const slotInfo = availability.find((s) => s.slot === nextSlot);
      if (!slotInfo || !slotInfo.available) {
        const err = new Error(`The slot "${nextSlot}" on ${nextDate} is full.`);
        err.statusCode = 409;
        throw err;
      }
    }
  }

  const nextNotes = patch.notes !== undefined ? String(patch.notes).trim() : existing.notes;
  const now = new Date().toISOString();

  db.prepare(`
    UPDATE bookings
    SET status = ?, preferred_date = ?, time_slot = ?, notes = ?, updated_at = ?
    WHERE booking_ref = ?
  `).run(nextStatus, nextDate, nextSlot, nextNotes, now, bookingRef);

  const updated = db.prepare('SELECT * FROM bookings WHERE booking_ref = ?').get(bookingRef);
  return formatBookingRow(updated);
}

export function createInquiry(db, payload) {
  const name = String(payload.name || '').trim();
  const phone = normalizePhone(payload.phone);
  const message = String(payload.message || '').trim();
  if (name.length < 2) {
    const err = new Error('Please enter your name.');
    err.statusCode = 400;
    throw err;
  }
  if (sanitizeDigits(phone).length < 9) {
    const err = new Error('Please enter a valid phone number.');
    err.statusCode = 400;
    throw err;
  }
  if (message.length < 5) {
    const err = new Error('Please provide a brief inquiry message.');
    err.statusCode = 400;
    throw err;
  }

  const inquiryRef = `INQ-${randomInt(10000, 99999)}`;
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO inquiries (
      inquiry_ref, inquiry_type, name, phone, email, organization, zone, estimated_tonnage, message, status, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Open', ?)
  `).run(
    inquiryRef,
    String(payload.inquiryType || 'general'),
    name,
    phone,
    String(payload.email || '').trim(),
    String(payload.organization || '').trim(),
    String(payload.zone || '').trim(),
    String(payload.estimatedTonnage || '').trim(),
    message,
    now
  );

  return db.prepare('SELECT * FROM inquiries WHERE inquiry_ref = ?').get(inquiryRef);
}

export function getCatalogSummary() {
  return {
    products: PRODUCTS,
    zones: NAKURU_DELIVERY_ZONES,
    slots: BOOKING_SLOTS,
  };
}
