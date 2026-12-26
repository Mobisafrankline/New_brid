import express from 'express';
import { CATEGORIES, PRODUCTS } from './data/catalog.mjs';
import { NAKURU_DELIVERY_ZONES, BOOKING_SLOTS, calculateDeliveryFee, calculateWholesaleDiscount } from './deliveryZones.mjs';
import {
  createBooking,
  createInquiry,
  getSlotAvailability,
  listBookings,
  updateBooking,
} from './db.mjs';

export function createApiRouter(db) {
  const router = express.Router();
  router.use(express.json({ limit: '1mb' }));

  router.get('/health', (_req, res) => {
    res.json({
      ok: true,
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
          p.shortDesc.toLowerCase().includes(q) ||
          p.subType.toLowerCase().includes(q)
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
    const date = String(req.query.date || '').trim();
    const bookingType = String(req.query.bookingType || 'pickup').trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      res.status(400).json({ error: 'Query parameter date (YYYY-MM-DD) is required.' });
      return;
    }
    const slots = getSlotAvailability(db, date, bookingType);
    res.json({ date, bookingType, slots });
  });

  router.post('/quote-preview', (req, res) => {
    const rawItems = Array.isArray(req.body?.items) ? req.body.items : [];
    const bookingType = String(req.body?.bookingType || 'pickup');
    const locationZone = String(req.body?.locationZone || 'pinewood-industrial');

    const resolved = [];
    for (const raw of rawItems) {
      const product = PRODUCTS.find((p) => p.id === raw.productId);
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
    const bookings = listBookings(db, {
      q: req.query.q,
      status: req.query.status,
      bookingType: req.query.bookingType,
    });
    res.json({ bookings });
  });

  router.post('/bookings', (req, res) => {
    try {
      const result = createBooking(db, req.body || {});
      res.status(201).json(result);
    } catch (err) {
      const status = err.statusCode || 500;
      res.status(status).json({ error: err.message || 'Could not create booking.' });
    }
  });

  router.patch('/bookings/:ref', (req, res) => {
    try {
      const updated = updateBooking(db, req.params.ref, req.body || {});
      res.json({ booking: updated });
    } catch (err) {
      const status = err.statusCode || 500;
      res.status(status).json({ error: err.message || 'Could not update booking.' });
    }
  });

  router.post('/inquiries', (req, res) => {
    try {
      const inquiry = createInquiry(db, req.body || {});
      res.status(201).json({ inquiry });
    } catch (err) {
      const status = err.statusCode || 500;
      res.status(status).json({ error: err.message || 'Could not submit inquiry.' });
    }
  });

  return router;
}
