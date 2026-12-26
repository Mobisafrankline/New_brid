import { useState } from 'react';
import { CheckCircle2, Minus, Plus, ShieldAlert, X } from 'lucide-react';
import type { Product } from '../types/domain';
import { formatKes } from '../lib/format';
import { useStore } from '../context/StoreContext';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
}

export function ProductModal({ product, onClose }: ProductModalProps) {
  const { addToCart } = useStore();
  const [packIdx, setPackIdx] = useState(0);
  const [qty, setQty] = useState(1);

  if (!product) return null;
  const currentPack = product.packOptions[packIdx] || product.packOptions[0];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
    >
      <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-[#E5DEC9]">
        <div className="sticky top-0 bg-white/95 backdrop-blur-xs px-6 py-4 border-b border-[#E5DEC9] flex items-start justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#B45309]">
              {product.species} • {product.subType}
            </span>
            <h2 id="product-modal-title" className="font-serif-display text-2xl font-bold text-[#143627]">
              {product.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-[#FAF7F2] text-[#57534E]"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-6 space-y-5 sm:space-y-6">
          <p className="text-sm sm:text-base text-[#1C1917] leading-relaxed">{product.shortDesc}</p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3">
            <div className="bg-[#FAF7F2] p-3.5 rounded-xl border border-[#E5DEC9]">
              <div className="text-[11px] uppercase tracking-wider text-[#57534E] font-semibold">
                Analysis / Active
              </div>
              <div className="tabular-nums-mono font-bold text-[#143627] mt-1">
                {product.proteinPct}
              </div>
            </div>
            <div className="bg-[#FAF7F2] p-3.5 rounded-xl border border-[#E5DEC9]">
              <div className="text-[11px] uppercase tracking-wider text-[#57534E] font-semibold">
                Energy / Focus
              </div>
              <div className="tabular-nums-mono font-bold text-[#143627] mt-1">
                {product.energy}
              </div>
            </div>
            <div className="bg-[#FAF7F2] p-3.5 rounded-xl border border-[#E5DEC9]">
              <div className="text-[11px] uppercase tracking-wider text-[#57534E] font-semibold">
                Physical Form
              </div>
              <div className="font-bold text-[#143627] mt-1 text-sm">{product.form}</div>
            </div>
          </div>

          <div className="bg-[#F3F8F5] border border-[#CBE0D4] rounded-2xl p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#143627] mb-1.5">
              Recommended Feeding & Usage Guide
            </h3>
            <p className="text-sm text-[#1C1917] leading-relaxed">{product.feedingGuide}</p>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#57534E] mb-2.5">
              Quality & Formulation Highlights
            </h3>
            <ul className="space-y-2">
              {product.highlights.map((hl) => (
                <li key={hl} className="flex items-start gap-2.5 text-sm text-[#1C1917]">
                  <CheckCircle2 className="w-4 h-4 text-[#143627] shrink-0 mt-0.5" />
                  <span>{hl}</span>
                </li>
              ))}
            </ul>
          </div>

          {product.category === 'agrovet' && (
            <div className="flex items-start gap-3 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950">
              <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <span>
                Observe labeled withdrawal periods for milk and meat. Bring herd weights or book an
                in-shop Agrovet Consultation for exact dosage verification.
              </span>
            </div>
          )}

          {/* Selection & Add */}
          <div className="pt-4 border-t border-[#E5DEC9] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="flex flex-wrap gap-2">
                {product.packOptions.map((opt, idx) => (
                  <button
                    key={opt.size}
                    type="button"
                    onClick={() => setPackIdx(idx)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
                      idx === packIdx
                        ? 'bg-[#143627] text-white border-[#143627]'
                        : 'bg-[#FAF7F2] text-[#1C1917] border-[#E5DEC9]'
                    }`}
                  >
                    {opt.size} — {formatKes(opt.priceKes)}
                  </button>
                ))}
              </div>
              <div className="text-xs text-[#57534E]">
                In stock at Pinewood Depot: {currentPack.stockBags} units
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
              <div className="inline-flex items-center justify-between sm:justify-start border border-[#E5DEC9] rounded-xl bg-[#FAF7F2]">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="p-3 sm:p-2.5 hover:bg-[#EFE8D8] rounded-l-xl"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 font-bold tabular-nums-mono text-sm">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(200, q + 1))}
                  className="p-3 sm:p-2.5 hover:bg-[#EFE8D8] rounded-r-xl"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  addToCart(product, currentPack.size, qty);
                  onClose();
                }}
                className="w-full sm:w-auto px-5 py-3 sm:py-2.5 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white font-bold text-sm shadow-sm text-center"
              >
                Add {formatKes(currentPack.priceKes * qty)}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
