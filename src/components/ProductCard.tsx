import { useState } from 'react';
import { Info, Plus, ShieldCheck } from 'lucide-react';
import type { Product } from '../types/domain';
import { formatKes } from '../lib/format';
import { useStore } from '../context/StoreContext';

interface ProductCardProps {
  product: Product;
  onInspect: (product: Product) => void;
}

export function ProductCard({ product, onInspect }: ProductCardProps) {
  const { addToCart } = useStore();
  const [selectedPackIdx, setSelectedPackIdx] = useState(0);
  const currentPack = product.packOptions[selectedPackIdx] || product.packOptions[0];

  return (
    <article className="bg-white rounded-2xl border border-[#E5DEC9] shadow-xs hover:shadow-md transition-all flex flex-col overflow-hidden">
      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-2 mb-3">
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-[#E7F0EB] text-[#143627]">
            {product.species}
          </span>
          {product.badge && (
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#FEF3C7] text-[#B45309]">
              {product.badge}
            </span>
          )}
        </div>

        <h3 className="font-bold text-lg text-[#1C1917] leading-snug mb-2">{product.name}</h3>
        <p className="text-sm text-[#57534E] leading-relaxed mb-4 line-clamp-2">
          {product.shortDesc}
        </p>

        {/* Nutrition / Spec Pills */}
        <div className="flex flex-wrap gap-2 mb-4">
          <span className="tabular-nums-mono text-xs px-2.5 py-1 rounded-lg bg-[#FAF7F2] border border-[#E5DEC9] text-[#143627] font-semibold">
            {product.proteinPct}
          </span>
          <span className="text-xs px-2.5 py-1 rounded-lg bg-[#FAF7F2] border border-[#E5DEC9] text-[#57534E] font-medium">
            {product.form}
          </span>
          {product.isBulkEligible && (
            <span className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg bg-[#F3F8F5] text-[#245741] font-medium">
              <ShieldCheck className="w-3.5 h-3.5" />
              10+ Bag Discount
            </span>
          )}
        </div>

        {/* Pack Size Selector */}
        <div className="mt-auto pt-3 border-t border-[#F0EAE0]">
          <div className="text-xs font-semibold text-[#57534E] mb-2">Select Pack / Unit:</div>
          <div className="flex flex-wrap gap-1.5 mb-4">
            {product.packOptions.map((opt, idx) => (
              <button
                key={opt.size}
                type="button"
                onClick={() => setSelectedPackIdx(idx)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                  idx === selectedPackIdx
                    ? 'bg-[#143627] text-white border-[#143627]'
                    : 'bg-[#FAF7F2] text-[#1C1917] border-[#E5DEC9] hover:border-[#143627]/40'
                }`}
              >
                {opt.size}
              </button>
            ))}
          </div>

          <div className="flex items-end justify-between gap-2">
            <div>
              <div className="tabular-nums-mono text-xl font-bold text-[#143627]">
                {formatKes(currentPack.priceKes)}
              </div>
              <div className="text-[11px] text-[#57534E]">
                {currentPack.stockBags} units ready in Pinewood
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onInspect(product)}
                className="p-2.5 rounded-xl border border-[#E5DEC9] text-[#57534E] hover:text-[#143627] hover:bg-[#FAF7F2] transition-colors"
                title="View nutrition & feeding guide"
                aria-label={`Inspect ${product.name}`}
              >
                <Info className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => addToCart(product, currentPack.size, 1)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white text-xs font-bold shadow-xs transition-colors"
              >
                <Plus className="w-4 h-4" />
                Add to Book
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
