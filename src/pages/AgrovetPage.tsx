import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarCheck,
  CheckCircle2,
  ShieldAlert,
  Snowflake,
  Stethoscope,
  Syringe,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { ProductModal } from '../components/ProductModal';
import type { Product } from '../types/domain';

const HERD_CALENDAR = [
  {
    season: 'Weekly / Rainy Season High-Challenge',
    task: 'Acaricide Tick Spraying (ECF Prevention)',
    notes: 'Rotate Amitraz & synthetic pyrethroids under vet advice to prevent Rift Valley tick resistance.',
  },
  {
    season: 'Every 3 Months (Onset & End of Rains)',
    task: 'Broad-Spectrum Herd & Flock Deworming',
    notes: 'Albendazole / Levamisole flukicide dosing calibrated by live weight band.',
  },
  {
    season: 'Day 1 – Week 5 Poultry Brooding',
    task: 'Cold-Chain Vaccination Program',
    notes: 'Lasota (Day 7 & 21) and Gumboro (Day 14 & 28) kept strictly at 2–8°C; bring insulated flask.',
  },
  {
    season: 'Monthly & Dry-Off Dairy Check',
    task: 'Sub-Clinical Mastitis (CMT) Screening',
    notes: 'Strip-cup check before every milking, iodine teat dip post-milking, dry-cow hygiene check.',
  },
];

export function AgrovetPage() {
  const { products } = useStore();
  const [inspectedProduct, setInspectedProduct] = useState<Product | null>(null);

  const agrovetItems = products.filter(
    (p) => p.category === 'agrovet' || p.category === 'minerals-additives'
  );

  return (
    <div>
      {/* Hero Banner */}
      <section className="bg-[#143627] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-[#FDE68A] text-xs font-bold uppercase tracking-wider mb-4">
              <Stethoscope className="w-3.5 h-3.5" />
              New Brid Agrovet & Animal Health Desk
            </span>
            <h1 className="font-serif-display text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight mb-4">
              Preventive Herd Care, Cold-Chain Vaccines & Minerals in Pinewood
            </h1>
            <p className="text-[#D8E6DF] text-base leading-relaxed mb-6 max-w-2xl">
              Nutrition only reaches peak yield when parasites, tick-borne diseases, and mineral
              deficiencies are controlled. Visit our Pinewood Agrovet counter or book an
              on-farm Nakuru animal health & ration assessment.
            </p>
            <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3">
              <Link
                to="/book?type=vet-consult"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white font-bold text-sm transition-colors"
              >
                <CalendarCheck className="w-4 h-4" />
                Book Vet / Agrovet Consultation
              </Link>
              <a
                href="#agrovet-catalog"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 font-semibold text-sm transition-colors"
              >
                Browse Animal Health Supplies
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl overflow-hidden border border-white/15 shadow-xl">
              <img
                src="/images/agrovet-clinic.jpg"
                alt="New Brid Agrovet counter with mineral blocks and cold-chain vaccine storage"
                className="w-full h-72 object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Cold Chain + Responsible Care Pillars */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-2xl p-6 border border-[#E5DEC9]">
            <Snowflake className="w-7 h-7 text-[#143627] mb-3" />
            <h2 className="font-bold text-lg text-[#143627] mb-2">
              Solar-Backed 2–8°C Cold Chain
            </h2>
            <p className="text-sm text-[#57534E] leading-relaxed">
              Poultry and livestock vaccines stay potent even during Nakuru grid interruptions. We
              provide ice-pack cold boxes for pickup to your farm.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-[#E5DEC9]">
            <Syringe className="w-7 h-7 text-[#B45309] mb-3" />
            <h2 className="font-bold text-lg text-[#143627] mb-2">
              Accurate Dosage & Weight Charts
            </h2>
            <p className="text-sm text-[#57534E] leading-relaxed">
              Under-dosing dewormers breeds parasite resistance. Every drench purchase includes live
              weight-band calculation and milk/meat withdrawal reminders.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-[#E5DEC9]">
            <ShieldAlert className="w-7 h-7 text-[#143627] mb-3" />
            <h2 className="font-bold text-lg text-[#143627] mb-2">
              Ethical Veterinary Dispensing
            </h2>
            <p className="text-sm text-[#57534E] leading-relaxed">
              Routine minerals, acaricides, and dewormers are available OTC. Prescription
              antibiotics and clinical cases require assessment by a qualified vet/AHA.
            </p>
          </div>
        </div>
      </section>

      {/* Agrovet & Mineral Products */}
      <section id="agrovet-catalog" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14">
        <div className="mb-8">
          <span className="text-xs font-bold uppercase tracking-widest text-[#B45309]">
            Dispensed at Pinewood Counter
          </span>
          <h2 className="font-serif-display text-3xl font-bold text-[#143627] mt-1">
            Animal Health Supplies & Mineral Supplements
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {agrovetItems.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onInspect={setInspectedProduct}
            />
          ))}
        </div>
      </section>

      {/* Rift Valley Preventive Schedule */}
      <section className="bg-[#F3EDE2] border-t border-[#E5DEC9] py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#B45309]">
                Nakuru County Field Schedule
              </span>
              <h2 className="font-serif-display text-3xl font-bold text-[#143627] mt-1">
                Preventive Herd & Flock Care Calendar
              </h2>
            </div>
            <Link
              to="/book?type=vet-consult"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#143627] text-white text-sm font-bold hover:bg-[#1B4332] transition-colors shrink-0"
            >
              Schedule On-Farm Visit
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {HERD_CALENDAR.map((item) => (
              <div
                key={item.task}
                className="bg-white rounded-2xl p-6 border border-[#E5DEC9] flex items-start gap-4"
              >
                <CheckCircle2 className="w-5 h-5 text-[#143627] shrink-0 mt-1" />
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-[#B45309]">
                    {item.season}
                  </div>
                  <h3 className="font-bold text-lg text-[#1C1917] mt-0.5 mb-1">{item.task}</h3>
                  <p className="text-sm text-[#57534E] leading-relaxed">{item.notes}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <ProductModal product={inspectedProduct} onClose={() => setInspectedProduct(null)} />
    </div>
  );
}
