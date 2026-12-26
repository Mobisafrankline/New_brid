export const NAKURU_DELIVERY_ZONES = [
  {
    id: 'pinewood-industrial',
    name: 'Pinewood & Nakuru Industrial Area',
    distanceKm: '0–4 km',
    feeKes: 200,
    freeAboveBags: 5,
    schedule: 'Same-day express dispatch (within 2 hrs)',
  },
  {
    id: 'nakuru-cbd-milimani',
    name: 'Nakuru CBD, Milimani, Section 58 & London',
    distanceKm: '4–9 km',
    feeKes: 350,
    freeAboveBags: 10,
    schedule: 'Same-day morning & afternoon runs',
  },
  {
    id: 'lanet-pipeline-freearea',
    name: 'Lanet, Pipeline, Free Area & Barnabas',
    distanceKm: '8–16 km',
    feeKes: 500,
    freeAboveBags: 15,
    schedule: 'Daily 09:00 AM & 02:30 PM trucks',
  },
  {
    id: 'njoro-egerton',
    name: 'Njoro, Egerton & Ngata',
    distanceKm: '15–24 km',
    feeKes: 700,
    freeAboveBags: 20,
    schedule: 'Mon–Sat 10:00 AM route',
  },
  {
    id: 'bahati-mailisita-kabarak',
    name: 'Bahati, Maili Sita, Kabarak & Kiamaina',
    distanceKm: '12–25 km',
    feeKes: 750,
    freeAboveBags: 20,
    schedule: 'Mon–Sat 11:00 AM route',
  },
  {
    id: 'rongai-salgaa',
    name: 'Rongai, Salgaa & Kampi ya Moto',
    distanceKm: '22–38 km',
    feeKes: 1100,
    freeAboveBags: 30,
    schedule: 'Tue, Thu & Sat scheduled fleet',
  },
  {
    id: 'subukia-solai',
    name: 'Subukia & Solai Highlands',
    distanceKm: '32–48 km',
    feeKes: 1400,
    freeAboveBags: 35,
    schedule: 'Mon, Wed & Fri dairy corridor run',
  },
  {
    id: 'gilgil-naivasha-molo',
    name: 'Gilgil, Molo & Naivasha Corridor',
    distanceKm: '40–72 km',
    feeKes: 1800,
    freeAboveBags: 50,
    schedule: 'Scheduled bulk & cooperative dispatch',
  },
];

export const BOOKING_SLOTS = {
  pickup: [
    '07:30 - 08:30',
    '08:30 - 09:30',
    '09:30 - 10:30',
    '10:30 - 11:30',
    '11:30 - 12:30',
    '14:00 - 15:00',
    '15:00 - 16:00',
    '16:00 - 17:30',
  ],
  delivery: [
    'Morning Window (08:00 - 12:00)',
    'Midday Window (12:00 - 15:00)',
    'Afternoon Window (15:00 - 18:00)',
  ],
  'vet-consult': [
    '08:30 - 09:30',
    '09:30 - 10:30',
    '10:30 - 11:30',
    '14:00 - 15:00',
    '15:00 - 16:00',
    '16:00 - 17:00',
  ],
  'bulk-milling': [
    'Morning Batch (08:00 - 12:00)',
    'Afternoon Batch (13:30 - 17:30)',
  ],
};

export const SLOT_CAPACITY = {
  pickup: 4,
  delivery: 3,
  'vet-consult': 2,
  'bulk-milling': 2,
};

export function calculateWholesaleDiscount(items, subtotalKes) {
  const totalBags = items.reduce((sum, item) => sum + (item.isBulkEligible ? item.quantity : 0), 0);
  if (totalBags >= 50) {
    return { rate: 0.09, amountKes: Math.round(subtotalKes * 0.09), tierLabel: 'Commercial 50+ Bags (9% off)' };
  }
  if (totalBags >= 10) {
    return { rate: 0.05, amountKes: Math.round(subtotalKes * 0.05), tierLabel: 'Semi-Wholesale 10+ Bags (5% off)' };
  }
  return { rate: 0, amountKes: 0, tierLabel: 'Standard Retail' };
}

export function calculateDeliveryFee(zoneId, totalBags) {
  const zone = NAKURU_DELIVERY_ZONES.find((z) => z.id === zoneId);
  if (!zone) return 0;
  if (totalBags >= zone.freeAboveBags) return 0;
  return zone.feeKes;
}
