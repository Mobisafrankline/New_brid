import { CheckCircle2, MapPin, Printer, Search, Sprout } from 'lucide-react';
import type { BookingRecord } from '../types/domain';
import { BOOKING_TYPE_LABELS, formatDisplayDate, formatKes } from '../lib/format';

interface BookingReceiptProps {
  booking: BookingRecord;
  discountTier?: string;
  onBookAnother: () => void;
  onTrackBookings: () => void;
}

export function BookingReceipt({
  booking,
  discountTier,
  onBookAnother,
  onTrackBookings,
}: BookingReceiptProps) {
  return (
    <div className="bg-white rounded-3xl border border-[#E5DEC9] shadow-md overflow-hidden max-w-3xl mx-auto">
      <div className="bg-[#143627] text-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <img
            src="/images/new-brid-badge.png"
            alt="New Brid Livestock & Agrovet"
            className="w-12 h-12 rounded-full object-cover ring-2 ring-[#EAB308]/60 shrink-0"
          />
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest font-bold text-[#FDE68A]">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Reservation Confirmed
            </span>
            <h2 className="font-serif-display text-2xl sm:text-3xl font-bold mt-0.5">
              {booking.bookingRef}
            </h2>
            <p className="text-xs text-[#C7DAD0] mt-1">
              {BOOKING_TYPE_LABELS[booking.bookingType] || booking.bookingType} •{' '}
              {formatDisplayDate(booking.preferredDate)} ({booking.timeSlot})
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="no-print inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm font-semibold border border-white/20 self-start"
        >
          <Printer className="w-4 h-4" />
          Print Receipt
        </button>
      </div>

      <div className="p-6 sm:p-8 space-y-6">
        {/* Farmer & Location Info */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#FAF7F2] rounded-2xl p-4 border border-[#E5DEC9] text-sm">
          <div>
            <div className="text-xs font-bold uppercase text-[#57534E]">Customer / Farm</div>
            <div className="font-bold text-[#143627] mt-1">{booking.customerName}</div>
            {booking.farmName && <div className="text-[#1C1917]">{booking.farmName}</div>}
            <div className="tabular-nums-mono text-xs text-[#57534E] mt-0.5">{booking.phone}</div>
          </div>

          <div>
            <div className="text-xs font-bold uppercase text-[#57534E]">
              Dispatch / Appointment Location
            </div>
            <div className="font-bold text-[#143627] mt-1">{booking.locationZoneLabel}</div>
            {booking.exactAddress && (
              <div className="text-xs text-[#57534E] mt-0.5">{booking.exactAddress}</div>
            )}
            <div className="text-xs font-semibold text-[#B45309] mt-1">
              Payment: {booking.paymentPreference}
            </div>
          </div>
        </div>

        {booking.consultTopic && (
          <div className="bg-[#F3F8F5] rounded-xl p-4 border border-[#CBE0D4] text-sm">
            <span className="font-bold text-[#143627]">Consultation Topic:</span>{' '}
            {booking.consultTopic}{' '}
            {booking.speciesFocus ? `(${booking.speciesFocus}${booking.herdSize ? `, ${booking.herdSize} head/birds` : ''})` : ''}
          </div>
        )}

        {/* Items Table (Desktop) & Stacked Cards (Mobile) */}
        {booking.items.length > 0 && (
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#57534E] mb-3">
              Reserved Feeds & Agrovet Items
            </h3>
            <div className="sm:hidden space-y-2.5">
              {booking.items.map((item) => (
                <div
                  key={`${item.productId}-${item.packSize}-m`}
                  className="p-3.5 rounded-2xl bg-[#FAF7F2] border border-[#E5DEC9] flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-sm text-[#1C1917] leading-snug">
                      {item.productName}
                    </div>
                    <div className="text-xs text-[#57534E] mt-0.5">
                      {item.quantity} × {item.packSize}
                    </div>
                  </div>
                  <div className="tabular-nums-mono font-bold text-sm text-[#143627] shrink-0">
                    {formatKes(item.lineTotalKes)}
                  </div>
                </div>
              ))}
            </div>
            <div className="hidden sm:block border border-[#E5DEC9] rounded-2xl overflow-hidden">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#FAF7F2] border-b border-[#E5DEC9] text-xs uppercase text-[#57534E]">
                  <tr>
                    <th className="py-2.5 px-4">Product</th>
                    <th className="py-2.5 px-3">Pack</th>
                    <th className="py-2.5 px-3 text-right">Qty</th>
                    <th className="py-2.5 px-4 text-right">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0EAE0]">
                  {booking.items.map((item) => (
                    <tr key={`${item.productId}-${item.packSize}`}>
                      <td className="py-3 px-4 font-semibold text-[#1C1917]">{item.productName}</td>
                      <td className="py-3 px-3 text-xs text-[#57534E]">{item.packSize}</td>
                      <td className="py-3 px-3 text-right tabular-nums-mono font-semibold">
                        {item.quantity}
                      </td>
                      <td className="py-3 px-4 text-right tabular-nums-mono font-bold text-[#143627]">
                        {formatKes(item.lineTotalKes)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Financial Summary */}
        {booking.totalKes > 0 && (
          <div className="border-t border-[#E5DEC9] pt-4 space-y-2 text-sm">
            <div className="flex justify-between text-[#57534E]">
              <span>Items Subtotal</span>
              <span className="tabular-nums-mono font-semibold">{formatKes(booking.subtotalKes)}</span>
            </div>
            {booking.discountKes > 0 && (
              <div className="flex justify-between text-[#245741]">
                <span>Wholesale Discount {discountTier ? `(${discountTier})` : ''}</span>
                <span className="tabular-nums-mono font-semibold">
                  -{formatKes(booking.discountKes)}
                </span>
              </div>
            )}
            <div className="flex justify-between text-[#57534E]">
              <span>Delivery Fee</span>
              <span className="tabular-nums-mono font-semibold">
                {booking.deliveryFeeKes === 0 ? 'FREE' : formatKes(booking.deliveryFeeKes)}
              </span>
            </div>
            <div className="flex justify-between text-lg font-bold text-[#143627] pt-2 border-t border-[#F0EAE0]">
              <span>Payable Total</span>
              <span className="tabular-nums-mono">{formatKes(booking.totalKes)}</span>
            </div>
          </div>
        )}

        <div className="flex items-start gap-2.5 text-xs text-[#57534E] bg-[#FAF7F2] rounded-xl p-3.5 border border-[#E5DEC9]">
          <MapPin className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" />
          <span>
            New Brid Livestock Feeds & Agrovet — Pinewood, off Nakuru Industrial Area Road. Show
            booking reference <strong className="text-[#143627]">{booking.bookingRef}</strong> at
            the dispatch counter or to our driver. Desk: <strong>0708 384 917</strong> •{' '}
            <strong>njihiae03@gmail.com</strong>.
          </span>
        </div>

        <div className="no-print flex flex-wrap gap-3 pt-2">
          <button
            type="button"
            onClick={onTrackBookings}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#143627] hover:bg-[#1B4332] text-white font-bold text-sm"
          >
            <Search className="w-4 h-4" />
            View in Booking Tracker
          </button>
          <button
            type="button"
            onClick={onBookAnother}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#E5DEC9] hover:bg-[#FAF7F2] text-[#143627] font-bold text-sm"
          >
            <Sprout className="w-4 h-4" />
            Create Another Booking
          </button>
        </div>
      </div>
    </div>
  );
}
