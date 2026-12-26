import React, { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  Phone,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { api } from '../lib/api';
import { useStore } from '../context/StoreContext';

const FAQS = [
  {
    q: 'Where exactly is New Brid Livestock Feeds located in Nakuru?',
    a: 'We are located in Pinewood (Pineword), off the Nakuru Industrial Area Access Road near Pinewood Police Post — just minutes from Nakuru CBD with spacious loading access for both boda bodas, pickups, and 7-tonne lorries.',
  },
  {
    q: 'Do I have to pay online when I submit a feed booking?',
    a: 'No. Online booking reserves your exact bags and 1-hour Pinewood loading bay or Nakuru delivery window at locked-in pricing. You pay via M-Pesa Till or cash/card at pickup or upon truck dispatch.',
  },
  {
    q: 'Can you deliver small orders (under 10 bags) around Nakuru?',
    a: 'Yes! Orders of any size can be scheduled for delivery to Pinewood, Industrial Area, CBD, Lanet, Pipeline, Njoro, or Bahati for a transparent zone fee, and delivery becomes completely FREE once your order meets the zone bag threshold.',
  },
  {
    q: 'Do you test feeds and maize raw materials for aflatoxin and moisture?',
    a: 'Every incoming batch of maize germ, concentrates, and compounded rations is kept on dry raised wooden pallets in ventilated storage and screened for moisture (<13%) and aflatoxin compliance.',
  },
  {
    q: 'Can I book an animal health / ration visit to my farm?',
    a: 'Yes. Select "Vet & Nutrition Consult" in the Booking System to schedule an in-shop ration audit at Pinewood or a farm visit within Nakuru County.',
  },
];

export function AboutPage() {
  const { showToast } = useStore();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sentRef, setSentRef] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleContactSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await api.createInquiry({
        inquiryType: 'general',
        name,
        phone,
        email,
        zone: 'Nakuru',
        message,
      });
      setSentRef(res.inquiry.inquiry_ref);
      setMessage('');
      showToast(`Message ${res.inquiry.inquiry_ref} sent!`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send message.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-16">
      {/* Intro */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-5">
          <span className="text-xs font-bold uppercase tracking-widest text-[#B45309]">
            Rooted in Pinewood, Nakuru, Kenya
          </span>
          <h1 className="font-serif-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#143627] leading-tight">
            Built to Keep Rift Valley Herds Productive Year-Round
          </h1>
          <p className="text-[#57534E] leading-relaxed">
            New Brid Livestock Feeds & Agrovet operates from the heart of Pinewood, Nakuru —
            bridging dependable compound feed supply, tested raw materials, clean hay, and
            preventive veterinary care so farmers spend less time chasing stock and more time
            growing milk, egg, and meat yields.
          </p>
          <div className="grid grid-cols-2 gap-4 pt-2">
            <div className="bg-white rounded-2xl p-4 border border-[#E5DEC9]">
              <div className="tabular-nums-mono text-2xl font-bold text-[#143627]">25+ Lines</div>
              <div className="text-xs text-[#57534E] mt-0.5">
                Dairy, poultry, pig, goat, sheep, rabbit & tilapia rations
              </div>
            </div>
            <div className="bg-white rounded-2xl p-4 border border-[#E5DEC9]">
              <div className="tabular-nums-mono text-2xl font-bold text-[#B45309]">8 Zones</div>
              <div className="text-xs text-[#57534E] mt-0.5">
                Scheduled delivery corridors across Nakuru County
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="rounded-3xl overflow-hidden border border-[#E5DEC9] shadow-md">
            <img
              src="/images/hero-nakuru-farm.jpg"
              alt="Nakuru Rift Valley dairy farming corridor served by New Brid Livestock Feeds"
              className="w-full h-80 object-cover"
            />
          </div>
        </div>
      </section>

      {/* Pinewood Location Schematic & Contact Info */}
      <section className="bg-white rounded-3xl border border-[#E5DEC9] overflow-hidden shadow-sm grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-7 p-6 sm:p-8 bg-[#F3EDE2]/60 border-b lg:border-b-0 lg:border-r border-[#E5DEC9]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#B45309]">
                Depot Landmark Guide
              </span>
              <h2 className="font-serif-display text-2xl font-bold text-[#143627]">
                Finding Us in Pinewood, Nakuru
              </h2>
            </div>
            <a
              href="https://www.google.com/maps/search/Pinewood+Nakuru+Kenya"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#E5DEC9] text-xs font-bold text-[#143627] hover:bg-[#FAF7F2] self-start sm:self-auto"
            >
              Open Google Maps
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* Crisp Schematic Locator Map */}
          <div className="rounded-2xl overflow-hidden border border-[#E5DEC9] bg-[#FAF7F2]">
            <svg
              viewBox="0 0 640 310"
              className="w-full h-auto block"
              role="img"
              aria-label="Schematic directions map showing Nakuru CBD, Industrial Area Access Road, Pinewood Police Post, and New Brid Livestock Feeds Depot"
            >
              <rect width="640" height="310" fill="#FAF7F2" />
              {/* Subtle grid */}
              <path
                d="M0 80 H640 M0 160 H640 M0 240 H640 M160 0 V310 M320 0 V310 M480 0 V310"
                stroke="#EAE3D2"
                strokeWidth="1"
              />
              {/* Nakuru-Nairobi Highway */}
              <path d="M20 70 Q240 60 620 95" stroke="#D6CCB4" strokeWidth="14" fill="none" />
              <path
                d="M20 70 Q240 60 620 95"
                stroke="#FAF7F2"
                strokeWidth="2"
                strokeDasharray="8 6"
                fill="none"
              />
              <text x="45" y="48" fontSize="11" fontWeight="700" fill="#57534E">
                NAKURU–NAIROBI HIGHWAY (A104)
              </text>

              {/* Industrial Area / Pinewood Access Road */}
              <path d="M250 72 L285 205 L510 220" stroke="#143627" strokeWidth="8" fill="none" />
              <text x="155" y="150" fontSize="11" fontWeight="700" fill="#143627">
                Industrial Area / Pinewood Rd
              </text>

              {/* CBD Marker */}
              <circle cx="110" cy="68" r="8" fill="#57534E" />
              <text x="72" y="96" fontSize="11" fontWeight="700" fill="#1C1917">
                Nakuru CBD (8 min)
              </text>

              {/* Pinewood Police Post Landmark */}
              <rect x="275" y="193" width="22" height="22" rx="4" fill="#B45309" />
              <text x="200" y="238" fontSize="11" fontWeight="700" fill="#B45309">
                Pinewood Police Post Landmark
              </text>

              {/* New Brid Depot Pin */}
              <circle cx="440" cy="214" r="24" fill="#143627" opacity="0.16" />
              <circle cx="440" cy="214" r="12" fill="#D97706" stroke="#FFFFFF" strokeWidth="3" />
              <rect x="360" y="142" width="225" height="46" rx="10" fill="#143627" />
              <text x="374" y="162" fontSize="12" fontWeight="700" fill="#FFFFFF">
                NEW BRID LIVESTOCK FEEDS
              </text>
              <text x="374" y="178" fontSize="10" fill="#FDE68A">
                Pinewood Depot • Lorry & Pickup Bay
              </text>

              {/* Lanet direction */}
              <text x="505" y="72" fontSize="11" fontWeight="700" fill="#57534E">
                To Lanet / Pipeline →
              </text>
            </svg>
          </div>

          <p className="text-xs text-[#57534E] mt-3">
            Tip for drivers: Turn off at Nakuru Industrial Area toward Pinewood Police Post; our
            loading yard is 200m ahead on the right with wide lorry turning space.
          </p>
        </div>

        <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <h3 className="font-serif-display text-xl font-bold text-[#143627]">
              Depot Contact & Hours
            </h3>

            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#D97706] shrink-0 mt-1" />
                <div>
                  <div className="font-bold text-[#1C1917]">Pinewood, Nakuru, Kenya</div>
                  <div className="text-[#57534E]">
                    Off Industrial Area Access Road, near Pinewood Police Post
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[#D97706] shrink-0 mt-1" />
                <div>
                  <a
                    href="tel:+254708384917"
                    className="font-bold text-[#1C1917] hover:text-[#143627] transition-colors"
                  >
                    0708 384 917
                  </a>
                  <div className="text-xs text-[#57534E]">Dispatch, Agrovet & WhatsApp Desk</div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-[#D97706] shrink-0 mt-1" />
                <div>
                  <a
                    href="mailto:njihiae03@gmail.com"
                    className="font-bold text-[#1C1917] hover:text-[#143627] transition-colors"
                  >
                    njihiae03@gmail.com
                  </a>
                  <div className="text-xs text-[#57534E]">Trade, schools & cooperative LPOs</div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-[#D97706] shrink-0 mt-1" />
                <div className="text-[#57534E]">
                  <div>
                    <strong className="text-[#1C1917]">Mon – Sat:</strong> 7:30 AM – 6:30 PM
                  </div>
                  <div>
                    <strong className="text-[#1C1917]">Sunday:</strong> 9:00 AM – 2:00 PM
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-[#F3F8F5] rounded-2xl p-4 border border-[#CBE0D4] flex items-start gap-3 text-xs text-[#143627]">
            <ShieldCheck className="w-5 h-5 shrink-0 mt-0.5" />
            <span>
              <strong>Quality Guarantee:</strong> Inspect bag seals, batch dates, and moisture test
              logs directly at our Pinewood loading bay before loading.
            </span>
          </div>
        </div>
      </section>

      {/* Contact Form & FAQ Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-6 bg-white rounded-3xl border border-[#E5DEC9] p-6 sm:p-8">
          <h2 className="font-serif-display text-2xl font-bold text-[#143627] mb-2">
            Send a Question to Our Pinewood Team
          </h2>
          <p className="text-sm text-[#57534E] mb-6">
            Ask about current daily bag stock, custom dairy rations, or Nakuru lorry dispatch.
          </p>

          {sentRef ? (
            <div className="bg-[#F3F8F5] border border-[#CBE0D4] rounded-2xl p-6 text-center space-y-2">
              <CheckCircle2 className="w-9 h-9 text-[#143627] mx-auto" />
              <div className="font-bold text-lg text-[#143627]">Message Sent ({sentRef})</div>
              <p className="text-sm text-[#57534E]">
                Our counter team will call or message you shortly on {phone}.
              </p>
              <button
                type="button"
                onClick={() => setSentRef(null)}
                className="mt-2 px-4 py-2 rounded-xl bg-[#143627] text-white text-xs font-bold"
              >
                Send Another Inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleContactSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-[#57534E] mb-1">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Esther Wambui"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E5DEC9] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-[#57534E] mb-1">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0722 000 000"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E5DEC9] text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-[#57534E] mb-1">
                  Email (Optional)
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.ke"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E5DEC9] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-[#57534E] mb-1">
                  How Can We Help? *
                </label>
                <textarea
                  rows={3}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Ask about Boma Rhodes hay availability, tilapia pellets, or poultry vaccinations..."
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
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white font-bold text-sm"
              >
                <Send className="w-4 h-4" />
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          )}
        </div>

        {/* Farmers FAQ Accordion */}
        <div className="lg:col-span-6 space-y-3">
          <h2 className="font-serif-display text-2xl font-bold text-[#143627] mb-4">
            Frequently Asked Questions
          </h2>
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={item.q}
                className="bg-white rounded-2xl border border-[#E5DEC9] overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-bold text-sm text-[#143627]"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 shrink-0 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-sm text-[#57534E] leading-relaxed border-t border-[#F0EAE0] pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
