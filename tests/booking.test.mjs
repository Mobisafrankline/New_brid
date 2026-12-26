import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import { createDatabase } from '../server/db.mjs';
import { createApiRouter } from '../server/api.mjs';

function startTestServer() {
  const db = createDatabase(':memory:');
  const app = express();
  app.use('/api', createApiRouter(db));
  return new Promise((resolve) => {
    const server = app.listen(0, () => {
      const addr = server.address();
      resolve({
        server,
        db,
        baseUrl: `http://127.0.0.1:${addr.port}`,
      });
    });
  });
}

test('GET /api/health & /api/catalog return complete Pinewood catalog and zones', async () => {
  const { server, db, baseUrl } = await startTestServer();
  try {
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const health = await healthRes.json();
    assert.equal(health.ok, true);

    const res = await fetch(`${baseUrl}/api/catalog`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.ok(data.products.length >= 20, 'Expected comprehensive livestock feed catalog');
    assert.ok(data.categories.length >= 9, 'Expected all feed & agrovet categories');
    assert.ok(data.zones.some((z) => z.id === 'pinewood-industrial'));
  } finally {
    server.close();
    db.close();
  }
});

test('POST /api/bookings enforces slot capacity, wholesale tiers, free delivery threshold, and rescheduling', async () => {
  const { server, db, baseUrl } = await startTestServer();
  try {
    const date = '2026-12-28';
    const slotResBefore = await fetch(`${baseUrl}/api/slots?date=${date}&bookingType=vet-consult`);
    const beforeData = await slotResBefore.json();
    const targetSlot = beforeData.slots[0].slot;
    assert.equal(beforeData.slots[0].remaining, 2);

    // 1. Test 12 bags to Lanet/Pipeline (free delivery threshold is 15 -> fee 500; 10+ bags -> 5% discount)
    const createRes = await fetch(`${baseUrl}/api/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        bookingType: 'delivery',
        customerName: 'Mary Njeri',
        phone: '0720 112 233',
        farmName: 'Pipeline Dairy Farm',
        locationZone: 'lanet-pipeline-freearea',
        exactAddress: 'Pipeline Estate Plot 14',
        preferredDate: date,
        timeSlot: 'Morning Window (08:00 - 12:00)',
        speciesFocus: 'Dairy Cattle',
        herdSize: 10,
        items: [{ productId: 'dairy-high-yield', packSize: '50 kg', quantity: 12 }],
        paymentPreference: 'M-Pesa Till on Dispatch',
      }),
    });
    assert.equal(createRes.status, 201);
    const created = await createRes.json();
    assert.match(created.booking.bookingRef, /^NB-\d{4}-\d+$/);
    assert.equal(created.booking.subtotalKes, 12 * 2150);
    assert.equal(created.booking.discountKes, Math.round(12 * 2150 * 0.05));
    assert.equal(created.booking.deliveryFeeKes, 500);
    assert.equal(created.booking.totalKes, 12 * 2150 - Math.round(12 * 2150 * 0.05) + 500);

    // 2. Test 50+ bags commercial tier (9% discount + FREE delivery in Lanet)
    const quoteRes = await fetch(`${baseUrl}/api/quote-preview`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        bookingType: 'delivery',
        locationZone: 'lanet-pipeline-freearea',
        items: [{ productId: 'layers-mash', packSize: '50 kg', quantity: 50 }],
      }),
    });
    assert.equal(quoteRes.status, 200);
    const quote = await quoteRes.json();
    assert.equal(quote.deliveryFeeKes, 0);
    assert.equal(quote.discountKes, Math.round(50 * 2640 * 0.09));

    // 3. Fill vet-consult slot to capacity (2) and verify 3rd returns 409 Conflict
    for (let i = 0; i < 2; i++) {
      const r = await fetch(`${baseUrl}/api/bookings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingType: 'vet-consult',
          customerName: `Farmer ${i}`,
          phone: `0711 000 00${i}`,
          preferredDate: date,
          timeSlot: targetSlot,
          consultTopic: 'Poultry brooding check',
          items: [],
        }),
      });
      assert.equal(r.status, 201);
    }

    const conflictRes = await fetch(`${baseUrl}/api/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        bookingType: 'vet-consult',
        customerName: 'Late Farmer',
        phone: '0799 888 777',
        preferredDate: date,
        timeSlot: targetSlot,
        consultTopic: 'Dairy ration audit',
        items: [],
      }),
    });
    assert.equal(conflictRes.status, 409);

    // 4. Reschedule and update status
    const patchRes = await fetch(`${baseUrl}/api/bookings/${created.booking.bookingRef}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        status: 'Out for Delivery',
        preferredDate: '2026-12-29',
        timeSlot: 'Afternoon Window (15:00 - 18:00)',
      }),
    });
    assert.equal(patchRes.status, 200);
    const patched = await patchRes.json();
    assert.equal(patched.booking.status, 'Out for Delivery');
    assert.equal(patched.booking.preferredDate, '2026-12-29');

    // 5. Filter lookup by phone digits
    const listRes = await fetch(`${baseUrl}/api/bookings?q=112233`);
    assert.equal(listRes.status, 200);
    const listData = await listRes.json();
    assert.equal(listData.bookings.length, 1);
    assert.equal(listData.bookings[0].bookingRef, created.booking.bookingRef);
  } finally {
    server.close();
    db.close();
  }
});

test('POST /api/inquiries persists wholesale and contact inquiries', async () => {
  const { server, db, baseUrl } = await startTestServer();
  try {
    const res = await fetch(`${baseUrl}/api/inquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        inquiryType: 'wholesale-quote',
        name: 'Subukia Co-op Buyer',
        phone: '0722 555 888',
        organization: 'Subukia Dairy Farmers',
        zone: 'Subukia & Solai Highlands',
        estimatedTonnage: '5 - 15 Tonnes / Month',
        message: 'Need monthly quote for 18% dairy meal and Boma Rhodes hay.',
      }),
    });
    assert.equal(res.status, 201);
    const data = await res.json();
    assert.match(data.inquiry.inquiry_ref, /^INQ-\d+$/);
  } finally {
    server.close();
    db.close();
  }
});

test('Vercel serverless handler (api/index.mjs) serves catalog, slots, and bookings', async () => {
  const { default: vercelApp } = await import('../api/index.mjs');
  const srv = await new Promise((resolve) => {
    const s = vercelApp.listen(0, () => resolve(s));
  });
  try {
    const baseUrl = `http://127.0.0.1:${srv.address().port}`;
    const catRes = await fetch(`${baseUrl}/api/catalog`);
    assert.equal(catRes.status, 200);
    const cat = await catRes.json();
    assert.ok(cat.products.length >= 25);

    const bookRes = await fetch(`${baseUrl}/api/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        bookingType: 'pickup',
        customerName: 'Vercel Smoke Test',
        phone: '0708 384 917',
        preferredDate: '2026-12-30',
        timeSlot: '08:30 - 09:30',
        items: [{ productId: 'dairy-high-yield', packSize: '50 kg', quantity: 2 }],
        paymentPreference: 'Pay at Pinewood Counter',
      }),
    });
    assert.equal(bookRes.status, 201);
    const created = await bookRes.json();
    assert.match(created.booking.bookingRef, /^NB-\d{4}-\d+$/);
  } finally {
    srv.close();
  }
});
