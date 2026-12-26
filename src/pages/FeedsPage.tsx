import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Filter, Search, ShoppingBag, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { ProductModal } from '../components/ProductModal';
import { formatKes } from '../lib/format';
import type { Product } from '../types/domain';

type PackFilter = 'all' | 'small' | '50kg' | '70kg' | 'forage';
type SortMode = 'featured' | 'price-asc' | 'price-desc';

export function FeedsPage() {
  const { products, categories, loadingCatalog, totalCartBags, cartSubtotalKes } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategory = searchParams.get('category') || 'all';

  const [query, setQuery] = useState('');
  const [packFilter, setPackFilter] = useState<PackFilter>('all');
  const [sortMode, setSortMode] = useState<SortMode>('featured');
  const [inspectedProduct, setInspectedProduct] = useState<Product | null>(null);

  function handleCategoryChange(catId: string) {
    if (catId === 'all') {
      searchParams.delete('category');
      setSearchParams(searchParams);
    } else {
      setSearchParams({ category: catId });
    }
  }

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((p) => {
      if (activeCategory !== 'all' && p.category !== activeCategory) return false;
      if (q) {
        const hay = `${p.name} ${p.species} ${p.shortDesc} ${p.subType} ${p.proteinPct}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (packFilter !== 'all') {
        const sizes = p.packOptions.map((o) => o.size.toLowerCase()).join(' ');
        if (packFilter === '50kg' && !sizes.includes('50 kg')) return false;
        if (packFilter === '70kg' && !sizes.includes('70 kg')) return false;
        if (
          packFilter === 'small' &&
          !p.packOptions.some((o) => /(2 kg|5 kg|10 kg|15 kg|20 kg|25 kg|ml|litre|kit|pack)/i.test(o.size))
        ) {
          return false;
        }
        if (packFilter === 'forage' && p.category !== 'forage-raw') return false;
      }
      return true;
    });

    if (sortMode === 'price-asc') {
      return [...list].sort(
        (a, b) => (a.packOptions[0]?.priceKes || 0) - (b.packOptions[0]?.priceKes || 0)
      );
    }
    if (sortMode === 'price-desc') {
      return [...list].sort(
        (a, b) => (b.packOptions[0]?.priceKes || 0) - (a.packOptions[0]?.priceKes || 0)
      );
    }
    return list;
  }, [products, activeCategory, query, packFilter, sortMode]);

  const currentCatObj = categories.find((c) => c.id === activeCategory);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#B45309]">
            New Brid Pinewood Catalog
          </span>
          <h1 className="font-serif-display text-3xl sm:text-4xl font-bold text-[#143627] mt-1">
            All Kenyan Livestock Feeds & Supplements
          </h1>
          <p className="text-[#57534E] mt-2 max-w-2xl">
            {currentCatObj?.description ||
              'Explore compound meals, pellets, crumbs, hay bales, molasses, mineral licks, and veterinary care products stocked fresh at Pinewood Depot, Nakuru.'}
          </p>
        </div>

        {totalCartBags > 0 && (
          <Link
            to="/book"
            className="inline-flex items-center gap-3 px-5 py-3 rounded-2xl bg-[#143627] text-white shadow-md hover:bg-[#1B4332] transition-colors shrink-0"
          >
            <ShoppingBag className="w-5 h-5 text-[#EAB308]" />
            <div className="text-left">
              <div className="text-xs text-[#C7DAD0]">Booking Basket Ready</div>
              <div className="font-bold text-sm tabular-nums-mono">
                {totalCartBags} items • {formatKes(cartSubtotalKes)}
              </div>
            </div>
            <ArrowRight className="w-4 h-4 ml-1" />
          </Link>
        )}
      </div>

      {/* Category Filter Pills (Horizontal Swipe on Mobile, Wrap on Desktop) */}
      <div className="flex overflow-x-auto no-scrollbar -mx-4 px-4 pb-2 sm:mx-0 sm:px-0 sm:pb-0 sm:flex-wrap gap-2 mb-6">
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => handleCategoryChange(cat.id)}
            className={`shrink-0 whitespace-nowrap px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors ${
              activeCategory === cat.id
                ? 'bg-[#143627] text-white border-[#143627]'
                : 'bg-white text-[#1C1917] border-[#E5DEC9] hover:border-[#143627]/40'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white rounded-2xl border border-[#E5DEC9] p-3.5 sm:p-4 mb-8 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#57534E] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by feed name or species..."
            className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E5DEC9] text-base sm:text-sm focus:outline-none focus:border-[#143627]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#57534E] hover:text-[#1C1917]"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
          <div className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-[#57534E]">
            <Filter className="w-3.5 h-3.5" />
            Pack:
          </div>
          <select
            aria-label="Filter by pack size"
            value={packFilter}
            onChange={(e) => setPackFilter(e.target.value as PackFilter)}
            className="w-full sm:w-auto px-3 py-2.5 sm:py-2 rounded-xl bg-[#FAF7F2] border border-[#E5DEC9] text-xs sm:text-sm font-medium focus:outline-none focus:border-[#143627]"
          >
            <option value="all">All Packs</option>
            <option value="small">2–25 kg / Litres</option>
            <option value="50kg">50 kg Bags</option>
            <option value="70kg">70 kg Bags</option>
            <option value="forage">Hay & Raw Mill</option>
          </select>

          <select
            aria-label="Sort products"
            value={sortMode}
            onChange={(e) => setSortMode(e.target.value as SortMode)}
            className="w-full sm:w-auto px-3 py-2.5 sm:py-2 rounded-xl bg-[#FAF7F2] border border-[#E5DEC9] text-xs sm:text-sm font-medium focus:outline-none focus:border-[#143627]"
          >
            <option value="featured">Recommended</option>
            <option value="price-asc">Price: Low–High</option>
            <option value="price-desc">Price: High–Low</option>
          </select>
        </div>
      </div>

      {/* Results */}
      {loadingCatalog ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-72 rounded-2xl bg-white border border-[#E5DEC9] animate-pulse" />
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#E5DEC9] p-12 text-center">
          <h2 className="font-serif-display text-2xl font-bold text-[#143627] mb-2">
            No Matching Feeds Found
          </h2>
          <p className="text-sm text-[#57534E] mb-5">
            Try clearing the pack filter or searching another livestock species. We also mill custom
            orders in Pinewood!
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setPackFilter('all');
              handleCategoryChange('all');
            }}
            className="px-5 py-2.5 rounded-xl bg-[#143627] text-white text-sm font-bold"
          >
            Reset Catalog Filters
          </button>
        </div>
      ) : (
        <>
          <div className="text-xs font-semibold text-[#57534E] mb-4">
            Showing {filteredProducts.length} product{filteredProducts.length === 1 ? '' : 's'}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onInspect={setInspectedProduct}
              />
            ))}
          </div>
        </>
      )}

      <ProductModal product={inspectedProduct} onClose={() => setInspectedProduct(null)} />
    </div>
  );
}
