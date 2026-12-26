import { CATEGORIES, PRODUCTS } from '../../server/data/catalog.mjs';
import {
  BOOKING_SLOTS,
  NAKURU_DELIVERY_ZONES,
  SLOT_CAPACITY,
  calculateDeliveryFee,
  calculateWholesaleDiscount,
} from '../../server/deliveryZones.mjs';
import type {
  BookingRecord,
  BookingStatus,
  BookingType,
  CategoryInfo,
  DeliveryZone,
  Product,
  QuotePreview,
  SlotAvailability,
} from '../types/domain';

export interface CatalogResponse {
  categories: CategoryInfo[];
  products: Product[];
  zones: DeliveryZone[];
  slots: Record<BookingType, string[]>;
}

const LOCAL_BOOKINGS_KEY = 'newbrid_fallback_bookings_v1';

class HttpStatusError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function requestJson<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {}),
    },
  });
  const text = await res.text();
  let data: Record<string, unknown> = {};
  try {
    data = text ? (JSON.parse(text) as Record<string, unknown>) : {};
  } catch {
    throw new Error(`Non-JSON response (${res.status})`);
  }
  if (!res.ok) {
    throw new HttpStatusError(
      res.status,
      String(data.error || `Request failed with status ${res.status}`)
    );
  }
  return data as T;
}

function readLocalBookings(): BookingRecord[] {
  try {
    const raw = localStorage.getItem(LOCAL_BOOKINGS_KEY);
    if (raw) return JSON.parse(raw) as BookingRecord[];
  } catch {
    // ignore
  }
  return [];
}

function saveLocalBookings(list: BookingRecord[]) {
  try {
    localStorage.setItem(LOCAL_BOOKINGS_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
}

function localQuotePreview(payload: {
  items: Array<{ productId: string; packSize: string; quantity: number }>;
  bookingType: BookingType;
  locationZone: string;
}): QuotePreview {
  const typedProducts = PRODUCTS as unknown as Product[];
  const resolved = payload.items
    .map((raw) => {
      const product = typedProducts.find((p) => p.id === raw.productId);
      if (!product) return null;
      const pack = product.packOptions.find((o) => o.size === raw.packSize) || product.packOptions[0];
      const quantity = Math.max(1, Math.min(500, Math.floor(Number(raw.quantity) || 1)));
      return {
        lineTotalKes: pack.priceKes * quantity,
        quantity,
        isBulkEligible: product.isBulkEligible,
      };
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  const subtotalKes = resolved.reduce((s, r) => s + r.lineTotalKes, 0);
  const discount = calculateWholesaleDiscount(resolved, subtotalKes);
  const totalBags = resolved.reduce((s, r) => s + r.quantity, 0);
  const deliveryFeeKes =
    payload.bookingType === 'delivery' ? calculateDeliveryFee(payload.locationZone, totalBags) : 0;

  return {
    subtotalKes,
    discountKes: discount.amountKes,
    discountTier: discount.tierLabel,
    deliveryFeeKes,
    totalKes: Math.max(0, subtotalKes - discount.amountKes + deliveryFeeKes),
    totalBags,
  };
}

export const api = {
  async getCatalog(category = 'all', q = ''): Promise<CatalogResponse> {
    try {
      const params = new URLSearchParams();
      if (category && category !== 'all') params.set('category', category);
      if (q) params.set('q', q);
      const qs = params.toString();
      return await requestJson<CatalogResponse>(`/api/catalog${qs ? `?${qs}` : ''}`);
    } catch {
      let items = PRODUCTS as unknown as Product[];
      if (category && category !== 'all') items = items.filter((p) => p.category === category);
      if (q) {
        const term = q.toLowerCase();
        items = items.filter(
          (p) =>
            p.name.toLowerCase().includes(term) ||
            p.species.toLowerCase().includes(term) ||
            p.shortDesc.toLowerCase().includes(term)
        );
      }
      return {
        categories: CATEGORIES as CategoryInfo[],
        products: items,
        zones: NAKURU_DELIVERY_ZONES as DeliveryZone[],
        slots: BOOKING_SLOTS as Record<BookingType, string[]>,
      };
    }
  },

  async getSlotAvailability(
    date: string,
    bookingType: BookingType
  ): Promise<{ date: string; bookingType: BookingType; slots: SlotAvailability[] }> {
    try {
      const params = new URLSearchParams({ date, bookingType });
      return await requestJson(`/api/slots?${params.toString()}`);
    } catch {
      const list = (BOOKING_SLOTS as Record<BookingType, string[]>)[bookingType] || BOOKING_SLOTS.pickup;
      const cap = (SLOT_CAPACITY as Record<string, number>)[bookingType] || 3;
      const local = readLocalBookings();
      return {
        date,
        bookingType,
        slots: list.map((slot) => {
          const booked = local.filter(
            (b) =>
              b.preferredDate === date &&
              b.bookingType === bookingType &&
              b.timeSlot === slot &&
              b.status !== 'Cancelled'
          ).length;
          const remaining = Math.max(0, cap - booked);
          return { slot, capacity: cap, booked, remaining, available: remaining > 0 };
        }),
      };
    }
  },

  async previewQuote(payload: {
    items: Array<{ productId: string; packSize: string; quantity: number }>;
    bookingType: BookingType;
    locationZone: string;
  }): Promise<QuotePreview> {
    try {
      return await requestJson('/api/quote-preview', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    } catch {
      return localQuotePreview(payload);
    }
  },

  async listBookings(filters?: { q?: string; status?: string; bookingType?: string }): Promise<{
    bookings: BookingRecord[];
  }> {
    try {
      const params = new URLSearchParams();
      if (filters?.q) params.set('q', filters.q);
      if (filters?.status && filters.status !== 'all') params.set('status', filters.status);
      if (filters?.bookingType && filters.bookingType !== 'all') {
        params.set('bookingType', filters.bookingType);
      }
      const qs = params.toString();
      return await requestJson(`/api/bookings${qs ? `?${qs}` : ''}`);
    } catch {
      let bookings = readLocalBookings();
      if (filters?.status && filters.status !== 'all') {
        bookings = bookings.filter((b) => b.status === filters.status);
      }
      if (filters?.q) {
        const term = filters.q.toLowerCase();
        bookings = bookings.filter(
          (b) =>
            b.bookingRef.toLowerCase().includes(term) ||
            b.customerName.toLowerCase().includes(term) ||
            b.phone.toLowerCase().includes(term)
        );
      }
      return { bookings };
    }
  },

  async createBooking(payload: {
    bookingType: BookingType;
    customerName: string;
    phone: string;
    email?: string;
    farmName?: string;
    locationZone: string;
    exactAddress?: string;
    preferredDate: string;
    timeSlot: string;
    consultTopic?: string;
    speciesFocus?: string;
    herdSize?: number;
    items: Array<{ productId: string; packSize: string; quantity: number }>;
    paymentPreference: string;
    notes?: string;
  }): Promise<{ booking: BookingRecord; discountTier: string }> {
    try {
      return await requestJson('/api/bookings', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    } catch (err) {
      if (err instanceof HttpStatusError && err.status >= 400 && err.status < 500 && err.status !== 404) {
        throw err;
      }
      const typedProducts = PRODUCTS as unknown as Product[];
      const resolvedItems = payload.items
        .map((raw) => {
          const p = typedProducts.find((item) => item.id === raw.productId);
          if (!p) return null;
          const pack = p.packOptions.find((o) => o.size === raw.packSize) || p.packOptions[0];
          const qty = Math.max(1, Math.floor(raw.quantity || 1));
          return {
            productId: p.id,
            productName: p.name,
            packSize: pack.size,
            quantity: qty,
            unitPriceKes: pack.priceKes,
            lineTotalKes: pack.priceKes * qty,
            isBulkEligible: p.isBulkEligible,
          };
        })
        .filter((x): x is NonNullable<typeof x> => Boolean(x));

      const q = localQuotePreview(payload);
      const zoneObj = (NAKURU_DELIVERY_ZONES as DeliveryZone[]).find((z) => z.id === payload.locationZone);
      const now = new Date().toISOString();
      const booking: BookingRecord = {
        bookingRef: `NB-${new Date().getFullYear()}-${Math.floor(2000 + Math.random() * 7999)}`,
        bookingType: payload.bookingType,
        customerName: payload.customerName,
        phone: payload.phone,
        email: payload.email || '',
        farmName: payload.farmName || '',
        locationZone: payload.locationZone,
        locationZoneLabel: zoneObj ? zoneObj.name : payload.locationZone,
        exactAddress: payload.exactAddress || '',
        preferredDate: payload.preferredDate,
        timeSlot: payload.timeSlot,
        consultTopic: payload.consultTopic || '',
        speciesFocus: payload.speciesFocus || '',
        herdSize: payload.herdSize || 0,
        items: resolvedItems,
        subtotalKes: q.subtotalKes,
        deliveryFeeKes: q.deliveryFeeKes,
        discountKes: q.discountKes,
        totalKes: q.totalKes,
        paymentPreference: payload.paymentPreference,
        notes: payload.notes || '',
        status: 'Confirmed',
        createdAt: now,
        updatedAt: now,
      };
      const existing = readLocalBookings();
      saveLocalBookings([booking, ...existing]);
      return { booking, discountTier: q.discountTier };
    }
  },

  async updateBooking(
    bookingRef: string,
    patch: { status?: string; preferredDate?: string; timeSlot?: string; notes?: string }
  ): Promise<{ booking: BookingRecord }> {
    try {
      return await requestJson(`/api/bookings/${encodeURIComponent(bookingRef)}`, {
        method: 'PATCH',
        body: JSON.stringify(patch),
      });
    } catch (err) {
      if (err instanceof HttpStatusError && err.status >= 400 && err.status < 500 && err.status !== 404) {
        throw err;
      }
      const list = readLocalBookings();
      const idx = list.findIndex((b) => b.bookingRef === bookingRef);
      if (idx === -1) throw new Error(`Booking ${bookingRef} was not found.`);
      list[idx] = {
        ...list[idx],
        status: (patch.status as BookingStatus) || list[idx].status,
        preferredDate: patch.preferredDate || list[idx].preferredDate,
        timeSlot: patch.timeSlot || list[idx].timeSlot,
        notes: patch.notes !== undefined ? patch.notes : list[idx].notes,
        updatedAt: new Date().toISOString(),
      };
      saveLocalBookings(list);
      return { booking: list[idx] };
    }
  },

  async createInquiry(payload: {
    inquiryType: string;
    name: string;
    phone: string;
    email?: string;
    organization?: string;
    zone?: string;
    estimatedTonnage?: string;
    message: string;
  }): Promise<{ inquiry: { inquiry_ref: string; status: string } }> {
    try {
      return await requestJson('/api/inquiries', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    } catch (err) {
      if (err instanceof HttpStatusError && err.status >= 400 && err.status < 500 && err.status !== 404) {
        throw err;
      }
      return {
        inquiry: {
          inquiry_ref: `INQ-${Math.floor(10000 + Math.random() * 89999)}`,
          status: 'Open',
        },
      };
    }
  },
};
