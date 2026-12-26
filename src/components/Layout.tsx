import React, { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  CalendarCheck,
  CheckCircle2,
  Clock,
  MapPin,
  Menu,
  Phone,
  ShoppingBag,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatKes } from '../lib/format';

const NAV_LINKS = [
  { to: '/', label: 'Home', mobileLabel: 'Home' },
  { to: '/feeds', label: 'Feeds', mobileLabel: 'All Livestock Feeds' },
  { to: '/agrovet', label: 'Agrovet', mobileLabel: 'Agrovet & Animal Health' },
  { to: '/feeding-guides', label: 'Calculator', mobileLabel: 'Ration Calculator & Guides' },
  { to: '/book', label: 'Bookings', mobileLabel: 'Book & Track Orders' },
  { to: '/wholesale', label: 'Wholesale', mobileLabel: 'Wholesale & Nakuru Delivery' },
  { to: '/about', label: 'Contact', mobileLabel: 'Pinewood Location & Contact' },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { totalCartBags, cartSubtotalKes, toastMessage } = useStore();
  const location = useLocation();

  React.useEffect(() => {
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#1C1917]">
      {/* Top Location & Operations Strip */}
      <div className="bg-[#0C2319] text-[#E7F0EB] text-[11px] sm:text-xs border-b border-white/10 no-print">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-x-5 min-w-0">
            <span className="inline-flex items-center gap-1.5 font-medium truncate">
              <MapPin className="w-3.5 h-3.5 text-[#EAB308] shrink-0" />
              <span className="sm:hidden">Pinewood, Nakuru</span>
              <span className="hidden sm:inline">Pinewood (Industrial Area Corridor), Nakuru, Kenya</span>
            </span>
            <span className="hidden md:inline-flex items-center gap-1.5 text-[#C7DAD0] whitespace-nowrap">
              <Clock className="w-3.5 h-3.5 text-[#EAB308] shrink-0" />
              Mon–Sat 7:30 AM – 6:30 PM • Sun 9:00 AM – 2:00 PM
            </span>
          </div>
          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            <a
              href="tel:+254708384917"
              className="inline-flex items-center gap-1.5 hover:text-white transition-colors font-semibold whitespace-nowrap"
            >
              <Phone className="w-3.5 h-3.5 text-[#EAB308] shrink-0" />
              <span>0708 384 917</span>
            </a>
            <Link
              to="/book?tab=track"
              className="hidden sm:inline-flex items-center gap-1 text-[#FDE68A] hover:text-white font-semibold transition-colors whitespace-nowrap"
            >
              Track Booking →
            </Link>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <header className="sticky top-0 z-40 bg-[#FAF7F2]/95 backdrop-blur-md border-b border-[#E5DEC9] no-print">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-2 sm:gap-4">
          <Link to="/" className="flex items-center gap-2 sm:gap-3 shrink-0 group min-w-0">
            <img
              src="/images/new-brid-badge.png"
              alt="New Brid Livestock & Agrovet logo"
              className="w-9 h-9 sm:w-11 sm:h-11 rounded-full object-cover shadow-sm ring-2 ring-[#D99E32]/40 group-hover:scale-105 transition-transform shrink-0"
            />
            <div className="whitespace-nowrap">
              <div className="font-serif-display text-base sm:text-xl font-bold tracking-tight text-[#143627] leading-none">
                New Brid
              </div>
              <div className="text-[9px] sm:text-[11px] uppercase tracking-[0.08em] sm:tracking-[0.14em] font-semibold text-[#57534E] mt-0.5">
                Livestock & Agrovet
              </div>
            </div>
          </Link>

          {/* Desktop 7-Page Navigation */}
          <nav
            aria-label="Main navigation"
            className="hidden lg:flex items-center gap-1 bg-[#F3EDE2]/70 border border-[#E5DEC9] p-1 rounded-2xl"
          >
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  `whitespace-nowrap px-3 xl:px-3.5 py-2 rounded-xl text-[13px] xl:text-sm font-semibold transition-all ${
                    isActive
                      ? 'bg-[#143627] text-white shadow-xs'
                      : 'text-[#1C1917] hover:bg-white/80 hover:text-[#143627]'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          {/* Booking Basket + CTA */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <Link
              to="/book"
              className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white text-xs sm:text-sm font-bold shadow-sm transition-colors whitespace-nowrap shrink-0"
            >
              {totalCartBags > 0 ? (
                <>
                  <ShoppingBag className="w-4 h-4 shrink-0" />
                  <span>{totalCartBags} {totalCartBags === 1 ? 'Item' : 'Items'}</span>
                  <span className="hidden xl:inline text-amber-100 tabular-nums-mono text-xs">
                    ({formatKes(cartSubtotalKes)})
                  </span>
                </>
              ) : (
                <>
                  <CalendarCheck className="w-4 h-4 shrink-0" />
                  <span className="sm:hidden">Book</span>
                  <span className="hidden sm:inline">Book Slot</span>
                </>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="lg:hidden p-2 rounded-xl border border-[#E5DEC9] bg-white text-[#143627] hover:bg-[#F3EDE2]"
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-[#E5DEC9] bg-white px-4 py-4 shadow-lg max-h-[80vh] overflow-y-auto">
            <nav className="grid grid-cols-1 gap-1.5">
              {NAV_LINKS.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === '/'}
                  className={({ isActive }) =>
                    `px-4 py-3 rounded-xl text-sm font-semibold ${
                      isActive
                        ? 'bg-[#143627] text-white'
                        : 'text-[#1C1917] hover:bg-[#FAF7F2]'
                    }`
                  }
                >
                  {link.mobileLabel}
                </NavLink>
              ))}
            </nav>
            <div className="mt-4 pt-4 border-t border-[#F0EAE0] grid grid-cols-2 gap-2.5">
              <Link
                to="/book?tab=track"
                className="py-2.5 px-3 rounded-xl bg-[#FAF7F2] border border-[#E5DEC9] text-center text-xs font-bold text-[#143627]"
              >
                Track Booking
              </Link>
              <a
                href="tel:+254708384917"
                className="py-2.5 px-3 rounded-xl bg-[#143627] text-center text-xs font-bold text-white"
              >
                Call 0708 384 917
              </a>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Live Feedback Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 inset-x-4 sm:inset-x-auto sm:bottom-5 sm:right-5 z-50 sm:max-w-sm bg-[#143627] text-white px-4 py-3 rounded-xl shadow-xl border border-white/15 flex items-center gap-3 text-sm no-print"
        >
          <CheckCircle2 className="w-5 h-5 text-[#EAB308] shrink-0" />
          <span className="font-medium leading-snug">{toastMessage}</span>
          <Link
            to="/book"
            className="ml-auto shrink-0 text-xs font-bold uppercase tracking-wider text-[#FDE68A] hover:underline"
          >
            Book →
          </Link>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-[#0C2319] text-[#E7F0EB] border-t border-white/10 mt-16 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <div className="flex items-center gap-3.5 mb-4">
              <img
                src="/images/new-brid-logo.png"
                alt="New Brid Livestock & Agrovet official logo"
                className="w-20 h-20 rounded-2xl object-cover border border-white/15 shadow-md shrink-0"
              />
              <div>
                <div className="font-serif-display text-xl font-bold text-white leading-tight">
                  New Brid Livestock Feeds
                </div>
                <div className="text-xs text-[#9BB7A9] mt-0.5">Pinewood, Nakuru, Kenya</div>
              </div>
            </div>
            <p className="text-sm text-[#C7DAD0] leading-relaxed">
              Full-spectrum Kenyan livestock feeds, KEBS-aligned rations, hay & silage inputs,
              mineral supplements, and cold-chain agrovet care serving farmers across Nakuru County
              and the Rift Valley.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-[#EAB308] mb-4">
              Explore 7 Pages
            </h3>
            <ul className="space-y-2 text-sm">
              {NAV_LINKS.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-[#C7DAD0] hover:text-white transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-[#EAB308] mb-4">
              Feeds & Services
            </h3>
            <ul className="space-y-2 text-sm text-[#C7DAD0]">
              <li>Dairy, Calf & Beef Rations</li>
              <li>Layers, Broilers & Improved Kienyeji</li>
              <li>Swine, Goat, Sheep, Rabbit & Tilapia Feeds</li>
              <li>Boma Rhodes, Lucerne Hay & Molasses</li>
              <li>Dewormers, Acaricides & Cold-Chain Vaccines</li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-[#EAB308] mb-4">
              Pinewood Depot & Hours
            </h3>
            <div className="space-y-2.5 text-sm text-[#C7DAD0]">
              <p>
                <strong className="text-white">Address:</strong> Pinewood Area, off Nakuru
                Industrial Area Access Road, near Pinewood Police Post, Nakuru, Kenya.
              </p>
              <p>
                <strong className="text-white">Dispatch Desk:</strong>{' '}
                <a href="tel:+254708384917" className="hover:text-white underline-offset-2 hover:underline">
                  0708 384 917
                </a>
              </p>
              <p>
                <strong className="text-white">Email:</strong>{' '}
                <a href="mailto:njihiae03@gmail.com" className="hover:text-white underline-offset-2 hover:underline">
                  njihiae03@gmail.com
                </a>
              </p>
              <p>
                <strong className="text-white">Payment Options:</strong> M-Pesa Till on
                Dispatch/Pickup, Depot Counter Cash/Card, Approved Cooperative Invoices.
              </p>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#9BB7A9]">
            <span>© {new Date().getFullYear()} New Brid Livestock Feeds & Agrovet — Pinewood, Nakuru, Kenya.</span>
            <span>KEBS Quality Aligned • Aflatoxin Screened • Vet Guided</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
