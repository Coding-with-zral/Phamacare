import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api';
import MedicineCard from '../components/MedicineCard';

type SortOption = 'featured' | 'price_asc' | 'price_desc' | 'rating_desc';
type RxFilter = 'all' | 'otc' | 'rx';

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const [categories, setCategories] = useState<any[]>([]);
  const [pharmacies, setPharmacies] = useState<any[]>([]);
  const [medicines, setMedicines] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [rxFilter, setRxFilter] = useState<RxFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [maxPrice, setMaxPrice] = useState<number>(5000);
  const [onlyDiscounted, setOnlyDiscounted] = useState(false);

  const category = params.get('category') || '';
  const search = params.get('search') || '';
  const pharmacy = params.get('pharmacy') || '';

  useEffect(() => {
    api.get('/api/categories').then((d) => setCategories(d.categories || [])).catch(() => {});
    api.get('/api/pharmacies').then((d) => setPharmacies(d.pharmacies || [])).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const qs = new URLSearchParams();
    if (category) qs.set('category', category);
    if (search) qs.set('search', search);
    if (pharmacy) qs.set('pharmacy', pharmacy);
    api
      .get(`/api/medicines?${qs.toString()}`)
      .then((d) => setMedicines(d.medicines || []))
      .catch(() => setMedicines([]))
      .finally(() => setLoading(false));
  }, [category, search, pharmacy]);

  const activeCategory = categories.find((c) => c.id === category);
  const activePharmacy = pharmacies.find((p) => p.id === pharmacy);

  const filtered = useMemo(() => {
    let list = medicines.filter((m) => {
      const effectivePrice = m.price * (1 - (m.discount_percent || 0) / 100);
      if (effectivePrice > maxPrice) return false;
      if (rxFilter === 'otc' && m.requires_prescription) return false;
      if (rxFilter === 'rx' && !m.requires_prescription) return false;
      if (onlyDiscounted && !(Number(m.discount_percent || 0) > 0)) return false;
      return true;
    });

    list = [...list].sort((a, b) => {
      const priceA = a.price * (1 - (a.discount_percent || 0) / 100);
      const priceB = b.price * (1 - (b.discount_percent || 0) / 100);
      if (sortBy === 'price_asc') return priceA - priceB;
      if (sortBy === 'price_desc') return priceB - priceA;
      if (sortBy === 'rating_desc') return (b.rating || 0) - (a.rating || 0);
      return (b.is_featured || 0) - (a.is_featured || 0);
    });

    return list;
  }, [medicines, maxPrice, rxFilter, onlyDiscounted, sortBy]);

  return (
    <div className="max-w-[1200px] mx-auto px-4 py-4">
      {/* Breadcrumb */}
      <div className="text-xs text-jumia-muted mb-3 flex items-center gap-1.5">
        <Link to="/" className="hover:text-clove">Home</Link>
        <span>›</span>
        <span className="text-ink font-medium">
          {search
            ? `Search: "${search}"`
            : activePharmacy
              ? activePharmacy.name
              : activeCategory
                ? activeCategory.name
                : 'All Medicines'}
        </span>
      </div>

      <div className="grid md:grid-cols-4 gap-4 items-start">
        {/* Left filter sidebar */}
        <aside className="md:col-span-1 bg-white rounded shadow-sm p-4 space-y-5 md:sticky md:top-28">
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-ink mb-2.5">Category</h2>
            <ul className="space-y-0.5 text-sm max-h-64 overflow-y-auto pr-1">
              <li>
                <button
                  onClick={() => setParams(search ? { search } : {})}
                  className={`w-full text-left px-2.5 py-1.5 rounded text-[13px] transition-colors ${
                    !category ? 'bg-jumia-soft text-clove font-semibold' : 'text-ink/80 hover:bg-parchment'
                  }`}
                >
                  All Medicines
                </button>
              </li>
              {categories.map((c) => (
                <li key={c.id}>
                  <button
                    onClick={() => setParams(search ? { category: c.id, search } : { category: c.id })}
                    className={`w-full text-left px-2.5 py-1.5 rounded text-[13px] truncate transition-colors ${
                      category === c.id ? 'bg-jumia-soft text-clove font-semibold' : 'text-ink/80 hover:bg-parchment'
                    }`}
                  >
                    {c.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t border-mist pt-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-ink mb-2.5">Type</h2>
            <div className="flex flex-col gap-1.5 text-[13px]">
              {[
                ['all', 'All Items'],
                ['otc', 'Over-the-Counter (OTC)'],
                ['rx', 'Prescription Required'],
              ].map(([val, label]) => (
                <label key={val} className="flex items-center gap-2 cursor-pointer text-ink/80">
                  <input
                    type="radio"
                    name="rxFilter"
                    checked={rxFilter === val}
                    onChange={() => setRxFilter(val as RxFilter)}
                    className="accent-clove"
                  />
                  {label}
                </label>
              ))}
            </div>
          </div>

          <div className="border-t border-mist pt-4">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-ink">Max Price</h2>
              <span className="text-xs font-semibold text-clove tabular-nums">KSh {maxPrice.toLocaleString()}</span>
            </div>
            <input
              type="range"
              min={100}
              max={5000}
              step={100}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-clove"
            />
          </div>

          <div className="border-t border-mist pt-4">
            <label className="flex items-center gap-2 text-[13px] text-ink/80 cursor-pointer">
              <input
                type="checkbox"
                checked={onlyDiscounted}
                onChange={(e) => setOnlyDiscounted(e.target.checked)}
                className="accent-clove"
              />
              Discounted Deals Only
            </label>
          </div>
        </aside>

        {/* Right results panel */}
        <div className="md:col-span-3 bg-white rounded shadow-sm overflow-hidden">
          <div className="px-4 py-3 border-b border-mist flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-lg font-bold text-ink">
                {search
                  ? `Results for "${search}"`
                  : activePharmacy
                    ? activePharmacy.name
                    : activeCategory
                      ? activeCategory.name
                      : 'All Medicines'}
              </h1>
              <p className="text-xs text-jumia-muted tabular-nums">
                {loading ? 'Loading…' : `${filtered.length} products found`}
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <label htmlFor="sort-select" className="text-jumia-muted font-medium">Sort by:</label>
              <select
                id="sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="rounded border border-[#D4D4D8] bg-white px-2.5 py-1.5 text-xs font-medium text-ink focus:outline-none focus:border-clove"
              >
                <option value="featured">Popularity</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating_desc">Top Rated</option>
              </select>
            </div>
          </div>

          <div className="p-3">
            {loading ? (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="bg-parchment/60 rounded h-72 animate-pulse" />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-16 px-4">
                <p className="text-sm font-semibold text-ink mb-1">No matching medicines found</p>
                <p className="text-xs text-jumia-muted mb-4">Try clearing your filters or searching another medicine name.</p>
                <button
                  onClick={() => {
                    setParams({});
                    setRxFilter('all');
                    setMaxPrice(5000);
                    setOnlyDiscounted(false);
                  }}
                  className="btn-secondary !py-2 text-xs"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {filtered.map((m) => (
                  <MedicineCard key={m.id} medicine={m} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
