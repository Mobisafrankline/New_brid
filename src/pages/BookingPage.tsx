import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CalendarCheck,
  Factory,
  Minus,
  Plus,
  Search,
  Stethoscope,
  Trash2,
  Truck,
  Warehouse,
} from 'lucide-react';
import { api } from '../lib/api';
import { useStore } from '../context/StoreContext';
import { formatKes, getTodayIsoDate } from '../lib/format';
import type {
  BookingRecord,
  BookingType,
  QuotePreview,
  SlotAvailability,
} from '../types/domain';
import { BookingReceipt } from '../components/BookingReceipt';
import { BookingTracker } from '../components/BookingTracker';

const BOOKING_MODES: Array<{
  id: BookingType;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: 'pickup',
    title: 'Pinewood Express Pickup',
    subtitle: 'Reserve a 1-hr loading bay window',
    icon: Warehouse,
  },
  {
    id: 'delivery',
    title: 'Nakuru Farm Delivery',
    subtitle: 'Scheduled truck dispatch to farm',
    icon: Truck,
  },
  {
    id: 'vet-consult',
    title: 'Vet & Nutrition Consult',
    subtitle: 'In-shop or on-farm ration & health check',
    icon: Stethoscope,
  },
  {
    id: 'bulk-milling',
    title: 'Bulk & Custom Milling',
    subtitle: '1–10+ tonnes / cooperative batches',
    icon: Factory,
  },
];

const CONSULT_TOPICS = [
  'Dairy Ration Optimization & Silage Balancing',
  'Day-Old Chick Brooding & Poultry Vaccination Plan',
  'Mastitis Screening & Dry-Cow Hygiene Audit',
  'Pig Grower-to-Finisher FCR Improvement',
  'Herd Deworming & ECF Tick Control Protocol',
  'On-Farm Concentrate Mixing Formulation',
];

export function BookingPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') === 'track' ? 'track' : 'new';
  const initialTypeParam = searchParams.get('type') as BookingType | null;
  const validTypes: BookingType[] = ['pickup', 'delivery', 'vet-consult', 'bulk-milling'];

  const [activeTab, setActiveTab] = useState<'new' | 'track'>(initialTab);
  const {
    products,
    zones,
    cart,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    totalCartBags,
    showToast,
  } = useStore();

  // Booking form state
  const [bookingType, setBookingType] = useState<BookingType>(
    initialTypeParam && validTypes.includes(initialTypeParam) ? initialTypeParam : 'pickup'
  );
  const [preferredDate, setPreferredDate] = useState<string>(getTodayIsoDate(1));
  const [slots, setSlots] = useState<SlotAvailability[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [timeSlot, setTimeSlot] = useState<string>('');

  // Quick product picker inside booking page
  const [quickProductId, setQuickProductId] = useState<string>('dairy-high-yield');
  const [quickPackSize, setQuickPackSize] = useState<string>('50 kg');
  const [quickQty, setQuickQty] = useState<number>(2);

  // Farmer / farm fields
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [farmName, setFarmName] = useState('');
  const [locationZone, setLocationZone] = useState('pinewood-industrial');
  const [exactAddress, setExactAddress] = useState('');
  const [consultTopic, setConsultTopic] = useState(CONSULT_TOPICS[0]);
  const [speciesFocus, setSpeciesFocus] = useState('Dairy Cattle');
  const [herdSize, setHerdSize] = useState<number>(10);
  const [paymentPreference, setPaymentPreference] = useState('Pay at Pinewood Counter');
  const [notes, setNotes] = useState('');

  const [quote, setQuote] = useState<QuotePreview>({
    subtotalKes: 0,
    discountKes: 0,
    discountTier: 'Standard Retail',
    deliveryFeeKes: 0,
    totalKes: 0,
    totalBags: 0,
  });

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmedResult, setConfirmedResult] = useState<{
    booking: BookingRecord;
    discountTier: string;
  } | null>(null);

  useEffect(() => {
    const t = searchParams.get('tab');
    if (t === 'track') setActiveTab('track');
    else if (t === 'new') setActiveTab('new');
  }, [searchParams]);

  // Keep quickPackSize aligned when quickProductId changes
  const selectedQuickProduct = products.find((p) => p.id === quickProductId) || products[0];
  useEffect(() => {
    if (selectedQuickProduct && selectedQuickProduct.packOptions.length > 0) {
      const stillValid = selectedQuickProduct.packOptions.some((o) => o.size === quickPackSize);
      if (!stillValid) {
        setQuickPackSize(selectedQuickProduct.packOptions[0].size);
      }
    }
  }, [selectedQuickProduct, quickPackSize]);

  // Fetch real-time slot availability
  useEffect(() => {
    let active = true;
    setLoadingSlots(true);
    api
      .getSlotAvailability(preferredDate, bookingType)
      .then((res) => {
        if (!active) return;
        setSlots(res.slots);
        setTimeSlot((prev) => {
          const prevOk = res.slots.find((s) => s.slot === prev && s.available);
          if (prevOk) return prevOk.slot;
          const firstOpen = res.slots.find((s) => s.available);
          return firstOpen ? firstOpen.slot : '';
        });
      })
      .catch(() => {
        if (active) setSlots([]);
      })
      .finally(() => {
        if (active) setLoadingSlots(false);
      });
    return () => {
      active = false;
    };
  }, [preferredDate, bookingType]);

  // Fetch server-computed quote preview whenever cart, bookingType, or zone changes
  useEffect(() => {
    let active = true;
    api
      .previewQuote({
        items: cart.map((i) => ({
          productId: i.productId,
          packSize: i.packSize,
          quantity: i.quantity,
        })),
        bookingType,
        locationZone,
      })
      .then((q) => {
        if (active) setQuote(q);
      })
      .catch(() => {
        // leave current quote
      });
    return () => {
      active = false;
    };
  }, [cart, bookingType, locationZone]);

  // Default payment preference per booking type
  useEffect(() => {
    if (bookingType === 'vet-consult' && cart.length === 0) {
      setPaymentPreference('Complimentary Nutrition Audit');
    } else if (bookingType === 'delivery') {
      setPaymentPreference('M-Pesa Till on Dispatch');
    } else if (bookingType === 'pickup') {
      setPaymentPreference('Pay at Pinewood Counter');
    } else if (bookingType === 'bulk-milling') {
      setPaymentPreference('Approved Cooperative Invoice');
    }
  }, [bookingType, cart.length]);

  const activeZone = zones.find((z) => z.id === locationZone);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitError(null);

    if ((bookingType === 'pickup' || bookingType === 'delivery') && cart.length === 0) {
      setSubmitError('Please add at least one feed or agrovet item to your booking order.');
      return;
    }
    if (!timeSlot) {
      setSubmitError('Please choose an available date and time window.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.createBooking({
        bookingType,
        customerName,
        phone,
        email,
        farmName,
        locationZone,
        exactAddress,
        preferredDate,
        timeSlot,
        consultTopic: bookingType === 'vet-consult' ? consultTopic : '',
        speciesFocus,
        herdSize,
        items: cart.map((c) => ({
          productId: c.productId,
          packSize: c.packSize,
          quantity: c.quantity,
        })),
        paymentPreference,
        notes,
      });

      setConfirmedResult(res);
      clearCart();
      showToast(`Booking ${res.booking.bookingRef} confirmed!`);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Unable to submit booking.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      {/* Page Header & Tab Switcher */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 no-print">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#B45309]">
            Online Reservations • Pinewood, Nakuru
          </span>
          <h1 className="font-serif-display text-3xl sm:text-4xl font-bold text-[#143627] mt-1">
            Feed Order, Delivery & Agrovet Booking System
          </h1>
          <p className="text-[#57534E] mt-2 max-w-2xl">
            Skip queues at our Pinewood loading bay, schedule Nakuru farm delivery, or book a
            veterinary & dairy/poultry ration consultation with live slot availability.
          </p>
        </div>

        <div className="w-full sm:w-auto grid grid-cols-2 sm:inline-flex p-1.5 rounded-2xl bg-[#EFE8D8] border border-[#E5DEC9] shrink-0">
          <button
            type="button"
            onClick={() => {
              setActiveTab('new');
              setSearchParams({ tab: 'new' });
            }}
            className={`inline-flex items-center justify-center gap-2 px-3 sm:px-4 py-2.5 sm:py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors ${
              activeTab === 'new'
                ? 'bg-[#143627] text-white shadow-xs'
                : 'text-[#57534E] hover:text-[#143627]'
            }`}
          >
            <CalendarCheck className="w-4 h-4 shrink-0" />
            New Booking
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('track');
              setSearchParams({ tab: 'track' });
            }}
            className={`inline-flex items-center justify-center gap-2 px-3 sm:px-4 py-2.5 sm:py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors ${
              activeTab === 'track'
                ? 'bg-[#143627] text-white shadow-xs'
                : 'text-[#57534E] hover:text-[#143627]'
            }`}
          >
            <Search className="w-4 h-4 shrink-0" />
            Track & Manage
          </button>
        </div>
      </div>

      {activeTab === 'track' ? (
        <BookingTracker />
      ) : confirmedResult ? (
        <BookingReceipt
          booking={confirmedResult.booking}
          discountTier={confirmedResult.discountTier}
          onBookAnother={() => setConfirmedResult(null)}
          onTrackBookings={() => {
            setConfirmedResult(null);
            setActiveTab('track');
            setSearchParams({ tab: 'track' });
          }}
        />
      ) : (
        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 8 Columns: Mode, Items, Slot, Farmer Details */}
          <div className="lg:col-span-8 space-y-6">
            {/* Step 1: Booking Type */}
            <section className="bg-white rounded-3xl border border-[#E5DEC9] p-6">
              <h2 className="font-serif-display text-xl font-bold text-[#143627] mb-4">
                1. Choose Service Mode
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {BOOKING_MODES.map((mode) => {
                  const Icon = mode.icon;
                  const active = bookingType === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setBookingType(mode.id)}
                      className={`p-4 rounded-2xl border text-left transition-all flex items-start gap-3.5 ${
                        active
                          ? 'bg-[#143627] text-white border-[#143627] shadow-sm'
                          : 'bg-[#FAF7F2] text-[#1C1917] border-[#E5DEC9] hover:border-[#143627]/40'
                      }`}
                    >
                      <div
                        className={`p-2 rounded-xl shrink-0 ${
                          active ? 'bg-white/15 text-[#FDE68A]' : 'bg-white text-[#143627]'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="font-bold text-sm">{mode.title}</div>
                        <div
                          className={`text-xs mt-0.5 ${
                            active ? 'text-[#C7DAD0]' : 'text-[#57534E]'
                          }`}
                        >
                          {mode.subtitle}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Step 2: Feeds & Agrovet Basket */}
            <section className="bg-white rounded-3xl border border-[#E5DEC9] p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-serif-display text-xl font-bold text-[#143627]">
                    2. Select Feeds & Agrovet Items
                  </h2>
                  <p className="text-xs text-[#57534E] mt-0.5">
                    {bookingType === 'vet-consult'
                      ? 'Optional for vet consultations — add feeds or mineral licks if you want them packed ready.'
                      : 'Add bags, hay bales, molasses, or agrovet packs. 10+ eligible bags unlock 5% off; 50+ unlock 9% off.'}
                  </p>
                </div>
                {cart.length > 0 && (
                  <button
                    type="button"
                    onClick={clearCart}
                    className="text-xs font-semibold text-red-700 hover:underline"
                  >
                    Clear Basket
                  </button>
                )}
              </div>

              {/* Inline Quick Add Bar */}
              {products.length > 0 && (
                <div className="bg-[#FAF7F2] rounded-2xl p-4 border border-[#E5DEC9] grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                  <div className="sm:col-span-5">
                    <label className="block text-[11px] font-bold uppercase text-[#57534E] mb-1">
                      Product
                    </label>
                    <select
                      value={quickProductId}
                      onChange={(e) => setQuickProductId(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white border border-[#E5DEC9] text-sm font-medium"
                    >
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-3">
                    <label className="block text-[11px] font-bold uppercase text-[#57534E] mb-1">
                      Pack Size
                    </label>
                    <select
                      value={quickPackSize}
                      onChange={(e) => setQuickPackSize(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white border border-[#E5DEC9] text-sm font-medium"
                    >
                      {(selectedQuickProduct?.packOptions || []).map((opt) => (
                        <option key={opt.size} value={opt.size}>
                          {opt.size} ({formatKes(opt.priceKes)})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-bold uppercase text-[#57534E] mb-1">
                      Qty
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={500}
                      value={quickQty}
                      onChange={(e) => setQuickQty(Math.max(1, Number(e.target.value) || 1))}
                      className="w-full px-3 py-2 rounded-xl bg-white border border-[#E5DEC9] text-sm font-bold tabular-nums-mono"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (selectedQuickProduct) {
                          addToCart(selectedQuickProduct, quickPackSize, quickQty);
                        }
                      }}
                      className="w-full py-2 px-3 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white font-bold text-sm inline-flex items-center justify-center gap-1"
                    >
                      <Plus className="w-4 h-4" />
                      Add
                    </button>
                  </div>
                </div>
              )}

              {/* Cart Items List */}
              {cart.length === 0 ? (
                <div className="text-center py-6 border border-dashed border-[#E5DEC9] rounded-2xl text-sm text-[#57534E]">
                  No items selected yet. Use the quick selector above to add feeds or mineral packs.
                </div>
              ) : (
                <div className="divide-y divide-[#F0EAE0] border border-[#E5DEC9] rounded-2xl overflow-hidden">
                  {cart.map((item) => (
                    <div
                      key={`${item.productId}-${item.packSize}`}
                      className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white"
                    >
                      <div>
                        <div className="font-bold text-sm text-[#1C1917]">{item.productName}</div>
                        <div className="text-xs text-[#57534E]">
                          {item.packSize} • {formatKes(item.unitPriceKes)} each
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto">
                        <div className="inline-flex items-center border border-[#E5DEC9] rounded-xl bg-[#FAF7F2]">
                          <button
                            type="button"
                            onClick={() =>
                              updateCartQuantity(item.productId, item.packSize, item.quantity - 1)
                            }
                            className="p-1.5 hover:bg-[#EFE8D8] rounded-l-xl"
                            aria-label="Decrease bag quantity"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-3 text-sm font-bold tabular-nums-mono">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateCartQuantity(item.productId, item.packSize, item.quantity + 1)
                            }
                            className="p-1.5 hover:bg-[#EFE8D8] rounded-r-xl"
                            aria-label="Increase bag quantity"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="tabular-nums-mono font-bold text-sm text-[#143627] min-w-24 text-right">
                          {formatKes(item.unitPriceKes * item.quantity)}
                        </div>

                        <button
                          type="button"
                          onClick={() => removeFromCart(item.productId, item.packSize)}
                          className="p-1.5 text-[#57534E] hover:text-red-700"
                          aria-label={`Remove ${item.productName}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Step 3: Live Date & Time Slot */}
            <section className="bg-white rounded-3xl border border-[#E5DEC9] p-6 space-y-4">
              <h2 className="font-serif-display text-xl font-bold text-[#143627]">
                3. Pick Date & Live Available Window
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="booking-date"
                    className="block text-xs font-bold uppercase text-[#57534E] mb-1.5"
                  >
                    Preferred Date
                  </label>
                  <input
                    id="booking-date"
                    type="date"
                    min={getTodayIsoDate(0)}
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    required
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E5DEC9] font-semibold text-sm focus:outline-none focus:border-[#143627]"
                  />
                </div>
                {bookingType === 'vet-consult' && (
                  <div>
                    <label
                      htmlFor="consult-topic"
                      className="block text-xs font-bold uppercase text-[#57534E] mb-1.5"
                    >
                      Consultation Focus
                    </label>
                    <select
                      id="consult-topic"
                      value={consultTopic}
                      onChange={(e) => setConsultTopic(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E5DEC9] text-sm font-medium"
                    >
                      {CONSULT_TOPICS.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              <div>
                <div className="text-xs font-bold uppercase text-[#57534E] mb-2">
                  Available Windows for {preferredDate}
                </div>
                {loadingSlots ? (
                  <div className="h-20 rounded-xl bg-[#FAF7F2] animate-pulse" />
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {slots.map((s) => (
                      <button
                        key={s.slot}
                        type="button"
                        disabled={!s.available}
                        onClick={() => setTimeSlot(s.slot)}
                        className={`px-4 py-3 rounded-xl border text-left flex items-center justify-between transition-colors ${
                          !s.available
                            ? 'bg-stone-100 border-stone-200 text-stone-400 cursor-not-allowed'
                            : timeSlot === s.slot
                            ? 'bg-[#143627] text-white border-[#143627]'
                            : 'bg-[#FAF7F2] border-[#E5DEC9] hover:border-[#143627]/40'
                        }`}
                      >
                        <span className="font-semibold text-sm">{s.slot}</span>
                        <span
                          className={`text-xs font-bold ${
                            !s.available
                              ? 'text-stone-400'
                              : timeSlot === s.slot
                              ? 'text-[#FDE68A]'
                              : 'text-[#245741]'
                          }`}
                        >
                          {s.available ? `${s.remaining} open` : 'Full'}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </section>

            {/* Step 4: Farmer & Location Details */}
            <section className="bg-white rounded-3xl border border-[#E5DEC9] p-6 space-y-4">
              <h2 className="font-serif-display text-xl font-bold text-[#143627]">
                4. Farmer & Nakuru Location Details
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-[#57534E] mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Samuel Njoroge"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E5DEC9] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-[#57534E] mb-1">
                    Kenyan Phone / WhatsApp *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. 0712 345 678"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E5DEC9] text-sm tabular-nums-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-[#57534E] mb-1">
                    Farm / Enterprise Name
                  </label>
                  <input
                    type="text"
                    value={farmName}
                    onChange={(e) => setFarmName(e.target.value)}
                    placeholder="e.g. Menengai Dairy Farm"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E5DEC9] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-[#57534E] mb-1">
                    Email (Optional)
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="farmer@example.ke"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E5DEC9] text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-[#57534E] mb-1">
                    Nakuru Area / Delivery Zone
                  </label>
                  <select
                    value={locationZone}
                    onChange={(e) => setLocationZone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E5DEC9] text-sm font-medium"
                  >
                    {zones.map((z) => (
                      <option key={z.id} value={z.id}>
                        {z.name} ({z.distanceKm})
                      </option>
                    ))}
                  </select>
                  {bookingType === 'delivery' && activeZone && (
                    <p className="text-[11px] text-[#245741] mt-1 font-medium">
                      {activeZone.schedule} • Free delivery for {activeZone.freeAboveBags}+ bags
                      (otherwise {formatKes(activeZone.feeKes)}).
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-[#57534E] mb-1">
                    {bookingType === 'delivery'
                      ? 'Stage / Road / Gate Directions *'
                      : 'Vehicle / Pickup Note'}
                  </label>
                  <input
                    type="text"
                    required={bookingType === 'delivery'}
                    value={exactAddress}
                    onChange={(e) => setExactAddress(e.target.value)}
                    placeholder={
                      bookingType === 'delivery'
                        ? 'e.g. Pipeline Kwa Mwaura Stage, blue gate'
                        : 'e.g. Toyota Hilux Pickup KDG...'
                    }
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E5DEC9] text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-[#57534E] mb-1">
                    Primary Livestock Species
                  </label>
                  <select
                    value={speciesFocus}
                    onChange={(e) => setSpeciesFocus(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E5DEC9] text-sm"
                  >
                    <option>Dairy Cattle</option>
                    <option>Laying Hens</option>
                    <option>Broilers</option>
                    <option>Improved Kienyeji</option>
                    <option>Pigs & Swine</option>
                    <option>Dairy Goats / Sheep</option>
                    <option>Rabbits / Fish / Mixed Farm</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-[#57534E] mb-1">
                    Herd / Flock Size (Approx.)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={herdSize}
                    onChange={(e) => setHerdSize(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E5DEC9] text-sm tabular-nums-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-[#57534E] mb-1">
                  Payment Preference (Pay on Pickup / Dispatch)
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {[
                    'Pay at Pinewood Counter',
                    'M-Pesa Till on Dispatch',
                    'Approved Cooperative Invoice',
                  ].map((pref) => (
                    <button
                      key={pref}
                      type="button"
                      onClick={() => setPaymentPreference(pref)}
                      className={`px-3 py-2.5 rounded-xl text-xs font-bold border text-center ${
                        paymentPreference === pref
                          ? 'bg-[#143627] text-white border-[#143627]'
                          : 'bg-[#FAF7F2] border-[#E5DEC9]'
                      }`}
                    >
                      {pref}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-[#57534E] mb-1">
                  Additional Instructions (Optional)
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Any special loading instructions, custom mix ratios, or cold-pack needs..."
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E5DEC9] text-sm"
                />
              </div>
            </section>
          </div>

          {/* Right 4 Columns: Live Sticky Quote Summary */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 bg-[#0C2319] text-white rounded-3xl p-6 shadow-xl space-y-5">
            <div>
              <div className="text-xs font-bold uppercase tracking-widest text-[#EAB308]">
                Reservation Summary
              </div>
              <h3 className="font-serif-display text-2xl font-bold mt-1">
                {BOOKING_MODES.find((m) => m.id === bookingType)?.title}
              </h3>
              <p className="text-xs text-[#C7DAD0] mt-1">
                {preferredDate} • {timeSlot || 'Select a time slot'}
              </p>
            </div>

            <div className="border-y border-white/15 py-4 space-y-2.5 text-sm">
              <div className="flex justify-between text-[#D8E6DF]">
                <span>Selected Items ({totalCartBags} units)</span>
                <span className="tabular-nums-mono font-semibold">
                  {formatKes(quote.subtotalKes)}
                </span>
              </div>
              <div className="flex justify-between text-[#FDE68A]">
                <span>Bulk Discount ({quote.discountTier})</span>
                <span className="tabular-nums-mono font-semibold">
                  -{formatKes(quote.discountKes)}
                </span>
              </div>
              <div className="flex justify-between text-[#D8E6DF]">
                <span>Nakuru Delivery Fee</span>
                <span className="tabular-nums-mono font-semibold">
                  {bookingType === 'delivery'
                    ? quote.deliveryFeeKes === 0
                      ? 'FREE'
                      : formatKes(quote.deliveryFeeKes)
                    : 'KES 0 (Pickup)'}
                </span>
              </div>
            </div>

            <div className="flex items-baseline justify-between">
              <span className="text-sm font-semibold text-[#C7DAD0]">Estimated Total</span>
              <span className="tabular-nums-mono text-3xl font-bold text-white">
                {formatKes(quote.totalKes)}
              </span>
            </div>

            {submitError && (
              <div
                role="alert"
                className="p-3 rounded-xl bg-red-950/80 border border-red-400/40 text-xs text-red-100"
              >
                {submitError}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 px-5 rounded-xl bg-[#D97706] hover:bg-[#B45309] disabled:opacity-60 text-white font-bold text-sm shadow-lg transition-colors"
            >
              {submitting ? 'Confirming Reservation...' : 'Confirm & Generate Booking Code'}
            </button>

            <p className="text-[11px] text-[#9BB7A9] leading-relaxed">
              No online prepayment required today. Present your booking reference at our Pinewood
              counter or pay via M-Pesa Till upon arrival/dispatch.
            </p>
          </aside>
        </form>
      )}
    </div>
  );
}
