import React, { useEffect, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  RefreshCw,
  Search,
  Truck,
  XCircle,
} from 'lucide-react';
import { api } from '../lib/api';
import { BOOKING_TYPE_LABELS, formatDisplayDate, formatKes, getTodayIsoDate } from '../lib/format';
import type { BookingRecord, BookingStatus, SlotAvailability } from '../types/domain';
import { useStore } from '../context/StoreContext';

const STATUS_BADGES: Record<BookingStatus, string> = {
  Confirmed: 'bg-blue-50 text-blue-800 border-blue-200',
  Preparing: 'bg-amber-50 text-amber-800 border-amber-200',
  'Ready for Pickup': 'bg-emerald-50 text-emerald-800 border-emerald-200',
  'Out for Delivery': 'bg-purple-50 text-purple-800 border-purple-200',
  Completed: 'bg-stone-100 text-stone-700 border-stone-200',
  Cancelled: 'bg-red-50 text-red-700 border-red-200',
};

export function BookingTracker() {
  const { showToast } = useStore();
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [error, setError] = useState<string | null>(null);

  // Reschedule modal/inline state
  const [rescheduleTarget, setRescheduleTarget] = useState<BookingRecord | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState(getTodayIsoDate(1));
  const [rescheduleSlot, setRescheduleSlot] = useState('');
  const [rescheduleSlots, setRescheduleSlots] = useState<SlotAvailability[]>([]);
  const [savingRef, setSavingRef] = useState<string | null>(null);

  async function fetchBookings(q = searchQuery, status = statusFilter) {
    setLoading(true);
    setError(null);
    try {
      const res = await api.listBookings({ q, status });
      setBookings(res.bookings);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to fetch bookings');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchBookings('', 'all');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!rescheduleTarget) return;
    api
      .getSlotAvailability(rescheduleDate, rescheduleTarget.bookingType)
      .then((res) => {
        setRescheduleSlots(res.slots);
        const firstOpen = res.slots.find((s) => s.available);
        setRescheduleSlot(firstOpen?.slot || '');
      })
      .catch(() => setRescheduleSlots([]));
  }, [rescheduleTarget, rescheduleDate]);

  async function handleStatusUpdate(ref: string, status: BookingStatus) {
    setSavingRef(ref);
    try {
      const { booking } = await api.updateBooking(ref, { status });
      setBookings((prev) => prev.map((b) => (b.bookingRef === ref ? booking : b)));
      showToast(`Updated ${ref} to ${status}.`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Update failed');
    } finally {
      setSavingRef(null);
    }
  }

  async function handleConfirmReschedule(e: React.FormEvent) {
    e.preventDefault();
    if (!rescheduleTarget || !rescheduleSlot) return;
    setSavingRef(rescheduleTarget.bookingRef);
    try {
      const { booking } = await api.updateBooking(rescheduleTarget.bookingRef, {
        preferredDate: rescheduleDate,
        timeSlot: rescheduleSlot,
      });
      setBookings((prev) =>
        prev.map((b) => (b.bookingRef === booking.bookingRef ? booking : b))
      );
      showToast(`Rescheduled ${booking.bookingRef} to ${rescheduleDate} (${rescheduleSlot}).`);
      setRescheduleTarget(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not reschedule');
    } finally {
      setSavingRef(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Search & Status Filters */}
      <div className="bg-white rounded-2xl border border-[#E5DEC9] p-4 sm:p-5 space-y-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            fetchBookings(searchQuery, statusFilter);
          }}
          className="flex flex-col sm:flex-row gap-3"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#57534E] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by Booking Ref (e.g. NB-2026-1041), Phone, or Farmer Name..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E5DEC9] text-sm focus:outline-none focus:border-[#143627]"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-[#143627] hover:bg-[#1B4332] text-white font-bold text-sm shrink-0"
          >
            Search Bookings
          </button>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setStatusFilter('all');
              fetchBookings('', 'all');
            }}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#E5DEC9] hover:bg-[#FAF7F2] text-sm font-semibold text-[#57534E]"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
        </form>

        <div className="flex flex-wrap gap-2">
          {[
            'all',
            'Confirmed',
            'Ready for Pickup',
            'Out for Delivery',
            'Completed',
            'Cancelled',
          ].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => {
                setStatusFilter(st);
                fetchBookings(searchQuery, st);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                statusFilter === st
                  ? 'bg-[#143627] text-white border-[#143627]'
                  : 'bg-[#FAF7F2] text-[#57534E] border-[#E5DEC9] hover:text-[#143627]'
              }`}
            >
              {st === 'all' ? 'All Bookings' : st}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-36 rounded-2xl bg-white border border-[#E5DEC9] animate-pulse" />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#E5DEC9] p-10 text-center">
          <h3 className="font-serif-display text-xl font-bold text-[#143627] mb-1">
            No Matching Bookings Found
          </h3>
          <p className="text-sm text-[#57534E]">
            Check your reference code or phone digits, or switch back to "New Booking" to create a
            reservation.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <article
              key={b.bookingRef}
              className="bg-white rounded-2xl border border-[#E5DEC9] p-5 sm:p-6 shadow-xs"
            >
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-4 border-b border-[#F0EAE0]">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5 mb-1.5">
                    <span className="tabular-nums-mono font-bold text-base text-[#143627]">
                      {b.bookingRef}
                    </span>
                    <span
                      className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                        STATUS_BADGES[b.status] || 'bg-stone-100 text-stone-700'
                      }`}
                    >
                      {b.status}
                    </span>
                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#FAF7F2] border border-[#E5DEC9] text-[#57534E]">
                      {BOOKING_TYPE_LABELS[b.bookingType] || b.bookingType}
                    </span>
                  </div>

                  <div className="font-bold text-[#1C1917]">
                    {b.customerName}
                    {b.farmName ? ` — ${b.farmName}` : ''}
                  </div>
                  <div className="text-xs text-[#57534E] mt-0.5 flex flex-wrap gap-x-4 gap-y-1">
                    <span className="tabular-nums-mono">{b.phone}</span>
                    <span>{b.locationZoneLabel}</span>
                    {b.exactAddress && <span>• {b.exactAddress}</span>}
                  </div>
                </div>

                <div className="text-left md:text-right shrink-0">
                  <div className="inline-flex items-center gap-1.5 text-sm font-bold text-[#143627]">
                    <Calendar className="w-4 h-4 text-[#D97706]" />
                    {formatDisplayDate(b.preferredDate)}
                  </div>
                  <div className="flex md:justify-end items-center gap-1.5 text-xs text-[#57534E] mt-0.5">
                    <Clock className="w-3.5 h-3.5" />
                    {b.timeSlot}
                  </div>
                  {b.totalKes > 0 && (
                    <div className="tabular-nums-mono text-lg font-bold text-[#143627] mt-1">
                      {formatKes(b.totalKes)}
                    </div>
                  )}
                </div>
              </div>

              {/* Items or Consult Topic */}
              <div className="py-3 text-sm">
                {b.consultTopic && (
                  <div className="text-[#1C1917] mb-2">
                    <span className="font-semibold text-[#143627]">Topic:</span> {b.consultTopic}
                  </div>
                )}
                {b.items.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {b.items.map((item) => (
                      <span
                        key={`${item.productId}-${item.packSize}`}
                        className="text-xs px-2.5 py-1 rounded-lg bg-[#FAF7F2] border border-[#E5DEC9] text-[#1C1917]"
                      >
                        <strong>{item.quantity}x</strong> {item.productName} ({item.packSize})
                      </span>
                    ))}
                  </div>
                )}
                {b.notes && (
                  <p className="text-xs text-[#57534E] mt-2 italic">Note: “{b.notes}”</p>
                )}
              </div>

              {/* Actions */}
              {b.status !== 'Cancelled' && b.status !== 'Completed' && (
                <div className="pt-3 border-t border-[#F0EAE0] flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={savingRef === b.bookingRef}
                      onClick={() => {
                        setRescheduleTarget(b);
                        setRescheduleDate(b.preferredDate);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E5DEC9] hover:bg-[#FAF7F2] text-xs font-bold text-[#143627]"
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      Reschedule Slot
                    </button>
                    {b.bookingType === 'pickup' && b.status !== 'Ready for Pickup' && (
                      <button
                        type="button"
                        disabled={savingRef === b.bookingRef}
                        onClick={() => handleStatusUpdate(b.bookingRef, 'Ready for Pickup')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F3F8F5] hover:bg-[#E7F0EB] text-xs font-bold text-[#143627]"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Mark Ready
                      </button>
                    )}
                    {b.bookingType === 'delivery' && b.status !== 'Out for Delivery' && (
                      <button
                        type="button"
                        disabled={savingRef === b.bookingRef}
                        onClick={() => handleStatusUpdate(b.bookingRef, 'Out for Delivery')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F3F8F5] hover:bg-[#E7F0EB] text-xs font-bold text-[#143627]"
                      >
                        <Truck className="w-3.5 h-3.5" />
                        Dispatch Truck
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={savingRef === b.bookingRef}
                      onClick={() => handleStatusUpdate(b.bookingRef, 'Completed')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-xs font-bold text-stone-800"
                    >
                      Complete
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={savingRef === b.bookingRef}
                    onClick={() => handleStatusUpdate(b.bookingRef, 'Cancelled')}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-red-700 hover:bg-red-50"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    Cancel Booking
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      {/* Reschedule Modal */}
      {rescheduleTarget && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleConfirmReschedule}
            className="bg-white rounded-2xl max-w-md w-full p-6 border border-[#E5DEC9] shadow-xl space-y-4"
          >
            <h3 className="font-serif-display text-xl font-bold text-[#143627]">
              Reschedule {rescheduleTarget.bookingRef}
            </h3>
            <div>
              <label className="block text-xs font-bold uppercase text-[#57534E] mb-1">
                New Preferred Date
              </label>
              <input
                type="date"
                min={getTodayIsoDate(0)}
                value={rescheduleDate}
                onChange={(e) => setRescheduleDate(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E5DEC9] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-[#57534E] mb-1.5">
                Available Time Slots
              </label>
              <div className="grid grid-cols-1 gap-2 max-h-52 overflow-y-auto">
                {rescheduleSlots.map((s) => (
                  <button
                    key={s.slot}
                    type="button"
                    disabled={!s.available}
                    onClick={() => setRescheduleSlot(s.slot)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold border flex justify-between items-center ${
                      !s.available
                        ? 'bg-stone-100 text-stone-400 border-stone-200 cursor-not-allowed'
                        : rescheduleSlot === s.slot
                        ? 'bg-[#143627] text-white border-[#143627]'
                        : 'bg-[#FAF7F2] border-[#E5DEC9]'
                    }`}
                  >
                    <span>{s.slot}</span>
                    <span>{s.available ? `${s.remaining} open` : 'Full'}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRescheduleTarget(null)}
                className="px-4 py-2 rounded-xl border border-[#E5DEC9] text-sm font-semibold"
              >
                Close
              </button>
              <button
                type="submit"
                disabled={!rescheduleSlot || savingRef === rescheduleTarget.bookingRef}
                className="px-5 py-2 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white text-sm font-bold disabled:opacity-50"
              >
                Confirm New Slot
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
