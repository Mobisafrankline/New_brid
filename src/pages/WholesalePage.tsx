import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  CheckCircle2,
  Layers,
  Send,
  Truck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { api } from '../lib/api';
import { formatKes } from '../lib/format';

const TIERS = [
  {
    name: 'Smallholder Retail',
    volume: '1 – 9 Bags',
    discount: 'Standard Counter Price',
    perks: [
      'Same-day Pinewood loading bay pickup',
      'Free feeding chart & dosage advice',
      'Mix & match across any livestock species',
    ],
  },
  {
    name: 'Semi-Wholesale Farm',
    volume: '10 – 49 Bags',
    discount: '5% Instant Booking Discount',
    highlight: true,
    perks: [
      'Automatic 5% discount applied in booking system',
      'Qualifies for Free Delivery across core Nakuru zones',
      'Priority morning & afternoon truck windows',
    ],
  },
  {
    name: 'Commercial & Cooperative',
    volume: '50+ Bags / 3.5+ Tonnes',
    discount: '9% Commercial Rate + Custom Milling',
    perks: [
      'Dedicated 3.5T / 7T / 10T fleet allocation',
      'Custom dairy & poultry concentrate balancing',
      'Monthly cooperative invoicing & moisture QC certs',
    ],
  },
];

export function WholesalePage() {
  const { zones, showToast } = useStore();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [zone, setZone] = useState('Njoro / Egerton Corridor');
  const [estimatedTonnage, setEstimatedTonnage] = useState('2 – 5 Tonnes / Month');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [quoteRef, setQuoteRef] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleWholesaleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await api.createInquiry({
        inquiryType: 'wholesale-quote',
        name,
        phone,
        email,
        organization,
        zone,
        estimatedTonnage,
        message,
      });
      setQuoteRef(res.inquiry.inquiry_ref);
      setMessage('');
      showToast(`Wholesale inquiry ${res.inquiry.inquiry_ref} submitted!`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send wholesale inquiry.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-16">
      {/* Header Banner */}
      <section className="bg-[#0C2319] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7">
            <span className="text-xs font-bold uppercase tracking-widest text-[#EAB308]">
              Commercial Farms • Cooperatives • Sub-Stockists
            </span>
            <h1 className="font-serif-display text-3xl sm:text-4xl lg:text-5xl font-bold mt-2 mb-4">
              Wholesale Feed Supply & Nakuru County Logistics
            </h1>
            <p className="text-[#D8E6DF] text-base leading-relaxed max-w-2xl mb-6">
              Supplying dairy cooperatives, commercial poultry houses, boarding school farms, and
              regional agrovets directly from our Pinewood bulk depot with reliable fleet schedules
              across Nakuru and neighboring Rift Valley corridors.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/book?type=bulk-milling"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white font-bold text-sm"
              >
                <Layers className="w-4 h-4" />
                Book Bulk Milling Slot
              </Link>
              <a
                href="#wholesale-form"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 font-semibold text-sm"
              >
                Request Commercial Rate Sheet
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl overflow-hidden border border-white/15 shadow-xl">
              <img
                src="/images/feeds-warehouse.jpg"
                alt="New Brid Pinewood bulk feed depot"
                className="w-full h-72 object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Volume Tiers */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <span className="text-xs font-bold uppercase tracking-widest text-[#B45309]">
            Transparent Volume Pricing
          </span>
          <h2 className="font-serif-display text-3xl font-bold text-[#143627] mt-1">
            Automatic Bulk Tier Savings
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TIERS.map((tier) => (
            <div
              key={tier.name}
              className={`rounded-3xl p-6 border flex flex-col justify-between ${
                tier.highlight
                  ? 'bg-[#143627] text-white border-[#143627] shadow-lg'
                  : 'bg-white text-[#1C1917] border-[#E5DEC9]'
              }`}
            >
              <div>
                <div
                  className={`text-xs font-bold uppercase tracking-wider ${
                    tier.highlight ? 'text-[#FDE68A]' : 'text-[#B45309]'
                  }`}
                >
                  {tier.volume}
                </div>
                <h3 className="font-serif-display text-2xl font-bold mt-1">{tier.name}</h3>
                <div
                  className={`tabular-nums-mono text-sm font-bold mt-2 mb-5 ${
                    tier.highlight ? 'text-[#E7F0EB]' : 'text-[#245741]'
                  }`}
                >
                  {tier.discount}
                </div>

                <ul className="space-y-2.5 text-sm mb-6">
                  {tier.perks.map((perk) => (
                    <li key={perk} className="flex items-start gap-2">
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          tier.highlight ? 'text-[#EAB308]' : 'text-[#143627]'
                        }`}
                      />
                      <span>{perk}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                to="/book"
                className={`w-full py-2.5 rounded-xl font-bold text-sm text-center transition-colors ${
                  tier.highlight
                    ? 'bg-[#D97706] hover:bg-[#B45309] text-white'
                    : 'bg-[#FAF7F2] hover:bg-[#EFE8D8] text-[#143627] border border-[#E5DEC9]'
                }`}
              >
                Book Order Now
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Nakuru Delivery Zones Schedule Table */}
      <section className="bg-[#F3EDE2] border-y border-[#E5DEC9] py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5 mb-2">
            <Truck className="w-5 h-5 text-[#B45309]" />
            <span className="text-xs font-bold uppercase tracking-widest text-[#B45309]">
              Pinewood Fleet Routes
            </span>
          </div>
          <h2 className="font-serif-display text-3xl font-bold text-[#143627] mb-6">
            Nakuru County & Regional Delivery Tariffs
          </h2>

          {/* Mobile Zone Cards */}
          <div className="md:hidden space-y-3">
            {zones.map((z) => (
              <div
                key={`${z.id}-m`}
                className="bg-white rounded-2xl border border-[#E5DEC9] p-4 space-y-2 shadow-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="font-bold text-sm text-[#143627]">{z.name}</div>
                  <span className="shrink-0 inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#F3F8F5] text-[#245741]">
                    {z.freeAboveBags}+ FREE
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs text-[#57534E]">
                  <span className="tabular-nums-mono">{z.distanceKm}</span>
                  <span className="font-bold tabular-nums-mono text-sm text-[#1C1917]">
                    {formatKes(z.feeKes)}
                  </span>
                </div>
                <div className="text-xs text-[#57534E] pt-1 border-t border-[#F0EAE0]">
                  {z.schedule}
                </div>
              </div>
            ))}
          </div>

          <div className="hidden md:block bg-white rounded-3xl border border-[#E5DEC9] overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#FAF7F2] border-b border-[#E5DEC9] text-xs uppercase text-[#57534E]">
                  <tr>
                    <th className="py-3.5 px-5">Delivery Zone</th>
                    <th className="py-3.5 px-4">Distance from Pinewood</th>
                    <th className="py-3.5 px-4">Standard Fee</th>
                    <th className="py-3.5 px-4">Free Delivery Threshold</th>
                    <th className="py-3.5 px-5">Dispatch Schedule</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0EAE0]">
                  {zones.map((z) => (
                    <tr key={z.id} className="hover:bg-[#FAF7F2]/60">
                      <td className="py-3.5 px-5 font-bold text-[#143627]">{z.name}</td>
                      <td className="py-3.5 px-4 text-[#57534E] tabular-nums-mono text-xs">
                        {z.distanceKm}
                      </td>
                      <td className="py-3.5 px-4 font-bold tabular-nums-mono text-[#1C1917]">
                        {formatKes(z.feeKes)}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#F3F8F5] text-[#245741]">
                          {z.freeAboveBags}+ bags FREE
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-xs text-[#57534E]">{z.schedule}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* Commercial Quote Form */}
      <section id="wholesale-form" className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <div className="bg-white rounded-3xl border border-[#E5DEC9] p-6 sm:p-10 shadow-sm">
          <div className="flex items-center gap-2.5 mb-2">
            <Building2 className="w-5 h-5 text-[#143627]" />
            <span className="text-xs font-bold uppercase tracking-widest text-[#B45309]">
              B2B & Cooperative Trade Desk
            </span>
          </div>
          <h2 className="font-serif-display text-3xl font-bold text-[#143627] mb-2">
            Request a Custom Wholesale Quote or Cooperative Account
          </h2>
          <p className="text-sm text-[#57534E] mb-6">
            Share your monthly tonnage, target species, and Nakuru/Rift Valley destination — our
            Pinewood trade manager responds the same business day.
          </p>

          {quoteRef ? (
            <div className="bg-[#F3F8F5] border border-[#CBE0D4] rounded-2xl p-6 text-center space-y-2">
              <CheckCircle2 className="w-10 h-10 text-[#143627] mx-auto" />
              <div className="font-serif-display text-2xl font-bold text-[#143627]">
                Quote Request Received ({quoteRef})
              </div>
              <p className="text-sm text-[#57534E]">
                Our wholesale team in Pinewood has logged your request and will contact {phone}.
              </p>
              <button
                type="button"
                onClick={() => setQuoteRef(null)}
                className="mt-3 px-4 py-2 rounded-xl bg-[#143627] text-white text-xs font-bold"
              >
                Submit Another Request
              </button>
            </div>
          ) : (
            <form onSubmit={handleWholesaleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-[#57534E] mb-1">
                    Contact Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Grace Mutiso"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E5DEC9] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-[#57534E] mb-1">
                    Phone / WhatsApp *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0712 345 678"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E5DEC9] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-[#57534E] mb-1">
                    Cooperative / School / Farm
                  </label>
                  <input
                    type="text"
                    value={organization}
                    onChange={(e) => setOrganization(e.target.value)}
                    placeholder="e.g. Subukia Dairy Co-op"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E5DEC9] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-[#57534E] mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="procurement@coop.co.ke"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E5DEC9] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-[#57534E] mb-1">
                    Delivery Region
                  </label>
                  <input
                    type="text"
                    value={zone}
                    onChange={(e) => setZone(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E5DEC9] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-[#57534E] mb-1">
                    Estimated Monthly Volume
                  </label>
                  <select
                    value={estimatedTonnage}
                    onChange={(e) => setEstimatedTonnage(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E5DEC9] text-sm"
                  >
                    <option>10 – 49 Bags / Month</option>
                    <option>2 – 5 Tonnes / Month</option>
                    <option>5 – 15 Tonnes / Month</option>
                    <option>15+ Tonnes / Month (Contract)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-[#57534E] mb-1">
                  Feed Mix & Schedule Requirements *
                </label>
                <textarea
                  rows={3}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="List target feed types (e.g. 60 bags 18% Dairy Meal + 40 bales Boma Rhodes) and preferred delivery days..."
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E5DEC9] text-sm"
                />
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#143627] hover:bg-[#1B4332] text-white font-bold text-sm"
              >
                <Send className="w-4 h-4" />
                {submitting ? 'Submitting...' : 'Submit Wholesale Inquiry'}
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
