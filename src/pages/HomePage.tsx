import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Calculator,
  CalendarCheck,
  CheckCircle2,
  MapPin,
  ShieldCheck,
  Stethoscope,
  Truck,
  Wheat,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { ProductModal } from '../components/ProductModal';
import type { Product } from '../types/domain';

const CATEGORY_CARDS = [
  {
    id: 'dairy-cattle',
    title: 'Dairy & Beef Cattle',
    subtitle: '18% High-Yield Dairy Meal, Calf Pellets & Concentrates',
    tag: 'Friesian • Ayrshire • Feedlot',
  },
  {
    id: 'poultry-layers',
    title: 'Layers & Chicks',
    subtitle: 'Chick & Duck Mash, Growers Mash & High-Peak Layers',
    tag: 'Mash & Pellets',
  },
  {
    id: 'poultry-broilers',
    title: 'Broilers & Kienyeji',
    subtitle: 'Broiler Starter Crumbs, Finisher & Kari/Kenbro Mash',
    tag: 'Fast FCR 1.65',
  },
  {
    id: 'pigs',
    title: 'Pigs & Swine',
    subtitle: 'Creep Pellets, Sow & Weaner Meal & Lean Porker Finisher',
    tag: 'Full Cycle Swine',
  },
  {
    id: 'sheep-goats',
    title: 'Dairy Goats & Sheep',
    subtitle: 'Dairy Goat Lactation & Low-Copper Dorper/Boer Pellets',
    tag: 'Toggenburg • Dorper',
  },
  {
    id: 'rabbit-fish-pet',
    title: 'Rabbits, Fish & Dogs',
    subtitle: 'High-Fiber Rabbit Pellets, Floating Tilapia & Kennel Meal',
    tag: 'Extruded Specialty',
  },
  {
    id: 'forage-raw',
    title: 'Hay, Molasses & Raw Mill',
    subtitle: 'Boma Rhodes & Lucerne Bales, Maize Germ, Bran & Cakes',
    tag: 'Dry Shed Stock',
  },
  {
    id: 'agrovet',
    title: 'Agrovet & Minerals',
    subtitle: 'Dewormers, Acaricides, Cold-Chain Vaccines & Maclick Salt',
    tag: 'Vet Guided Care',
  },
];

const TESTIMONIALS = [
  {
    quote:
      'Since switching our 18 Friesians in Lanet to New Brid 18% Super Dairy Meal and high-phosphorus mineral salt, daily herd average rose by 3.2 litres per cow with zero aflatoxin scares.',
    farmer: 'Josephat Karanja',
    farm: 'Lanet Ridge Dairy, Nakuru',
  },
  {
    quote:
      'Booking our 30 bags of Layers Mash online saves us an entire morning. We arrive at the Pinewood loading bay at 9:30 AM, load in 15 minutes, and head straight back to Njoro.',
    farmer: 'Beatrice Chebet',
    farm: 'Egerton Valley Poultry (1,400 Birds)',
  },
  {
    quote:
      'Their agrovet desk walked me through a Day 1–35 Newcastle and Gumboro vaccine cold-pack plan for 800 Kenbro chicks and checked our brooder rations on site.',
    farmer: 'David Ochieng',
    farm: 'Pipeline Progressive Farm',
  },
];

export function HomePage() {
  const { products, loadingCatalog } = useStore();
  const [inspectedProduct, setInspectedProduct] = useState<Product | null>(null);

  const featuredProducts = products
    .filter((p) =>
      [
        'dairy-high-yield',
        'layers-mash',
        'broiler-starter-crumbs',
        'sow-weaner-meal',
        'boma-rhodes-hay',
        'maclick-super-dairy',
      ].includes(p.id)
    )
    .slice(0, 6);

  return (
    <div>
      {/* Editorial Hero */}
      <section className="relative bg-[#0C2319] text-white overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="/images/hero-nakuru-farm.jpg"
            alt="Healthy dairy cattle grazing in Nakuru Rift Valley highlands"
            className="w-full h-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0C2319] via-[#0C2319]/90 to-[#0C2319]/55" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-24 lg:py-28">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-[#FDE68A] text-[11px] sm:text-xs font-bold uppercase tracking-wider mb-5 sm:mb-6">
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              Pinewood, Nakuru, Kenya • Agrovet & Feed Depot
            </div>

            <h1 className="font-serif-display text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-[1.1] mb-5 sm:mb-6">
              Precision Livestock Feeds & Agrovet Care Built for Kenyan Farmers.
            </h1>

            <p className="text-sm sm:text-lg text-[#D8E6DF] leading-relaxed max-w-2xl mb-7 sm:mb-8">
              From 18% high-yield dairy meal and broiler starter crumbs to Boma Rhodes hay, mineral
              licks, and cold-chain vaccines — New Brid Livestock Feeds stocks every ration you need
              in Pinewood, Nakuru with express loading-bay & farm delivery booking.
            </p>

            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-4">
              <Link
                to="/book"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white font-bold text-sm sm:text-base shadow-lg transition-colors"
              >
                <CalendarCheck className="w-5 h-5" />
                Book Feeds or Vet Slot
              </Link>
              <Link
                to="/feeds"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/25 font-semibold text-sm sm:text-base transition-colors"
              >
                Browse All Kenyan Feeds
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/feeding-guides"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-[#FDE68A] hover:text-white font-semibold text-sm transition-colors"
              >
                <Calculator className="w-4 h-4" />
                Calculate Herd Ration →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Operational Trust Strip */}
      <section className="bg-white border-b border-[#E5DEC9]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="flex items-start gap-3.5">
            <div className="p-2.5 rounded-xl bg-[#F3F8F5] text-[#143627]">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-sm text-[#143627]">KEBS & Aflatoxin Screened</div>
              <div className="text-xs text-[#57534E] mt-0.5">
                Dry pallet storage &lt;13% moisture with fresh batch turnover.
              </div>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="p-2.5 rounded-xl bg-[#FEF3C7] text-[#B45309]">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-sm text-[#143627]">Same-Day Nakuru Dispatch</div>
              <div className="text-xs text-[#57534E] mt-0.5">
                Pinewood, Lanet, Pipeline, Njoro, Bahati, Rongai & Molo routes.
              </div>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="p-2.5 rounded-xl bg-[#F3F8F5] text-[#143627]">
              <Stethoscope className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-sm text-[#143627]">Agrovet & Cold-Chain</div>
              <div className="text-xs text-[#57534E] mt-0.5">
                Solar-backed 2–8°C vaccines, acaricides, dewormers & mastitis kits.
              </div>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="p-2.5 rounded-xl bg-[#FEF3C7] text-[#B45309]">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-sm text-[#143627]">Up to 9% Bulk Tier Savings</div>
              <div className="text-xs text-[#57534E] mt-0.5">
                5% off 10+ bags & 9% off 50+ bags automatically calculated at booking.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* All Kinds of Feeds Directory */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#B45309]">
              Complete Kenyan Stockist Range
            </span>
            <h2 className="font-serif-display text-3xl sm:text-4xl font-bold text-[#143627] mt-1">
              Every Feed, Forage & Agrovet Line Under One Roof
            </h2>
          </div>
          <Link
            to="/feeds"
            className="inline-flex items-center gap-2 text-sm font-bold text-[#143627] hover:text-[#B45309] transition-colors shrink-0"
          >
            View full 25+ item catalog
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {CATEGORY_CARDS.map((cat) => (
            <Link
              key={cat.id}
              to={cat.id === 'agrovet' ? '/agrovet' : `/feeds?category=${cat.id}`}
              className="group bg-white rounded-2xl p-6 border border-[#E5DEC9] hover:border-[#143627] hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-[#F3F8F5] text-[#143627] group-hover:bg-[#143627] group-hover:text-[#FDE68A] flex items-center justify-center mb-4 transition-colors">
                  <Wheat className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-lg text-[#1C1917] group-hover:text-[#143627] mb-1.5">
                  {cat.title}
                </h3>
                <p className="text-sm text-[#57534E] leading-relaxed mb-4">{cat.subtitle}</p>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-[#F0EAE0] text-xs font-semibold">
                <span className="text-[#245741]">{cat.tag}</span>
                <span className="text-[#B45309] group-hover:translate-x-1 transition-transform">
                  Explore →
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="bg-[#F3EDE2] border-y border-[#E5DEC9] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#B45309]">
                Live Pinewood Depot Stock
              </span>
              <h2 className="font-serif-display text-3xl sm:text-4xl font-bold text-[#143627] mt-1">
                Fast-Moving Feeds & Minerals This Week
              </h2>
            </div>
            <Link
              to="/book"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#143627] text-white text-sm font-bold hover:bg-[#1B4332] transition-colors shrink-0"
            >
              Reserve Pickup Slot
            </Link>
          </div>

          {loadingCatalog ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-72 rounded-2xl bg-white/60 border border-[#E5DEC9] animate-pulse"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onInspect={setInspectedProduct}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Ration Calculator & Booking Spotlight */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-white rounded-3xl border border-[#E5DEC9] overflow-hidden shadow-sm grid grid-cols-1 lg:grid-cols-2">
          <div className="p-8 sm:p-12 flex flex-col justify-center">
            <span className="text-xs font-bold uppercase tracking-widest text-[#B45309] mb-2">
              Smart Farm Planning + Instant Booking
            </span>
            <h2 className="font-serif-display text-3xl font-bold text-[#143627] mb-4">
              Calculate Exact Monthly Bags Before You Load Your Pick-Up
            </h2>
            <p className="text-[#57534E] leading-relaxed mb-6">
              Unsure how many 50kg or 70kg bags your dairy cows, 500 broilers, or 300 layers need
              this month? Use our Kenyan Ration Calculator to compute daily kg, monthly feed
              budget, and load the exact order into our Pinewood loading-bay booking system.
            </p>
            <ul className="space-y-2.5 text-sm text-[#1C1917] mb-8">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#143627]" />
                Zero waiting in Pinewood queues with 1-hour express pickup bays
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#143627]" />
                Book in-shop or on-farm vet & nutritionist visits across Nakuru
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#143627]" />
                Transparent Nakuru delivery fees with free zone thresholds
              </li>
            </ul>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/feeding-guides"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#143627] hover:bg-[#1B4332] text-white font-bold text-sm transition-colors"
              >
                <Calculator className="w-4 h-4" />
                Open Ration Calculator
              </Link>
              <Link
                to="/wholesale"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-[#E5DEC9] hover:bg-[#FAF7F2] text-[#143627] font-bold text-sm transition-colors"
              >
                See Nakuru Delivery Zones
              </Link>
            </div>
          </div>
          <div className="min-h-[320px] lg:min-h-full">
            <img
              src="/images/feeds-warehouse.jpg"
              alt="Neatly palletized 50kg and 70kg livestock feed bags at New Brid depot"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Farmer Testimonials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-bold uppercase tracking-widest text-[#B45309]">
            Rift Valley Farmers
          </span>
          <h2 className="font-serif-display text-3xl font-bold text-[#143627] mt-1">
            Trusted Across Nakuru’s Dairy & Poultry Corridors
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t) => (
            <blockquote
              key={t.farmer}
              className="bg-white rounded-2xl p-6 border border-[#E5DEC9] shadow-xs flex flex-col justify-between"
            >
              <p className="text-sm text-[#1C1917] leading-relaxed mb-5">“{t.quote}”</p>
              <footer className="pt-4 border-t border-[#F0EAE0]">
                <div className="font-bold text-sm text-[#143627]">{t.farmer}</div>
                <div className="text-xs text-[#57534E]">{t.farm}</div>
              </footer>
            </blockquote>
          ))}
        </div>
      </section>

      <ProductModal product={inspectedProduct} onClose={() => setInspectedProduct(null)} />
    </div>
  );
}
