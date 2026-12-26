export type BookingType = 'pickup' | 'delivery' | 'vet-consult' | 'bulk-milling';

export type BookingStatus =
  | 'Confirmed'
  | 'Preparing'
  | 'Ready for Pickup'
  | 'Out for Delivery'
  | 'Completed'
  | 'Cancelled';

export interface PackOption {
  size: string;
  priceKes: number;
  stockBags: number;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  species: string;
  subType: string;
  proteinPct: string;
  energy: string;
  form: string;
  badge: string;
  isBulkEligible: boolean;
  isPrescriptionRequired: boolean;
  shortDesc: string;
  feedingGuide: string;
  highlights: string[];
  packOptions: PackOption[];
}

export interface CategoryInfo {
  id: string;
  label: string;
  description: string;
}

export interface DeliveryZone {
  id: string;
  name: string;
  distanceKm: string;
  feeKes: number;
  freeAboveBags: number;
  schedule: string;
}

export interface CartItem {
  productId: string;
  productName: string;
  packSize: string;
  quantity: number;
  unitPriceKes: number;
  isBulkEligible: boolean;
}

export interface BookingItemRecord extends CartItem {
  lineTotalKes: number;
}

export interface BookingRecord {
  id?: number;
  bookingRef: string;
  bookingType: BookingType;
  customerName: string;
  phone: string;
  email: string;
  farmName: string;
  locationZone: string;
  locationZoneLabel: string;
  exactAddress: string;
  preferredDate: string;
  timeSlot: string;
  consultTopic: string;
  speciesFocus: string;
  herdSize: number;
  items: BookingItemRecord[];
  subtotalKes: number;
  deliveryFeeKes: number;
  discountKes: number;
  totalKes: number;
  paymentPreference: string;
  notes: string;
  status: BookingStatus;
  createdAt: string;
  updatedAt: string;
}

export interface SlotAvailability {
  slot: string;
  capacity: number;
  booked: number;
  remaining: number;
  available: boolean;
}

export interface QuotePreview {
  subtotalKes: number;
  discountKes: number;
  discountTier: string;
  deliveryFeeKes: number;
  totalKes: number;
  totalBags: number;
}
