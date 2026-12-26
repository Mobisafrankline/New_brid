import type {
  BookingRecord,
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

async function requestJson<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed with status ${res.status}`);
  }
  return data as T;
}

export const api = {
  getCatalog(category = 'all', q = ''): Promise<CatalogResponse> {
    const params = new URLSearchParams();
    if (category && category !== 'all') params.set('category', category);
    if (q) params.set('q', q);
    const qs = params.toString();
    return requestJson<CatalogResponse>(`/api/catalog${qs ? `?${qs}` : ''}`);
  },

  getSlotAvailability(date: string, bookingType: BookingType): Promise<{
    date: string;
    bookingType: BookingType;
    slots: SlotAvailability[];
  }> {
    const params = new URLSearchParams({ date, bookingType });
    return requestJson(`/api/slots?${params.toString()}`);
  },

  previewQuote(payload: {
    items: Array<{ productId: string; packSize: string; quantity: number }>;
    bookingType: BookingType;
    locationZone: string;
  }): Promise<QuotePreview> {
    return requestJson('/api/quote-preview', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  listBookings(filters?: { q?: string; status?: string; bookingType?: string }): Promise<{
    bookings: BookingRecord[];
  }> {
    const params = new URLSearchParams();
    if (filters?.q) params.set('q', filters.q);
    if (filters?.status && filters.status !== 'all') params.set('status', filters.status);
    if (filters?.bookingType && filters.bookingType !== 'all') {
      params.set('bookingType', filters.bookingType);
    }
    const qs = params.toString();
    return requestJson(`/api/bookings${qs ? `?${qs}` : ''}`);
  },

  createBooking(payload: {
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
    return requestJson('/api/bookings', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateBooking(
    bookingRef: string,
    patch: { status?: string; preferredDate?: string; timeSlot?: string; notes?: string }
  ): Promise<{ booking: BookingRecord }> {
    return requestJson(`/api/bookings/${encodeURIComponent(bookingRef)}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
  },

  createInquiry(payload: {
    inquiryType: string;
    name: string;
    phone: string;
    email?: string;
    organization?: string;
    zone?: string;
    estimatedTonnage?: string;
    message: string;
  }): Promise<{ inquiry: { inquiry_ref: string; status: string } }> {
    return requestJson('/api/inquiries', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
};
