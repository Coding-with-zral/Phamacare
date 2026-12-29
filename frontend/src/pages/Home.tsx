import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import MedicineCard from '../components/MedicineCard';
import { getCategoryImage } from '../utils/productImage';

const QUICK_ACTIONS = [
  {
    to: '/prescriptions',
    title: 'Rx Workflow (Locked)',
    subtitle: 'No uploads',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
  },
  {
    to: '/interactions',
    title: 'Safety feature (Locked)',
    subtitle: 'No clinical advice',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
      </svg>
    ),
  },
  {
    to: '/dashboard',
    title: 'Track Order',
    subtitle: 'Sample order status',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" />
      </svg>
    ),
  },
];

export default function Home() {
  const [categories, setCategories] = useState<any[]>([]);
  const [featured, setFeatured] = useState<any[]>([]);
  const [allMeds, setAllMeds] = useState<any[]>([]);

  useEffect(() => {
    api.get('/api/categories').then((d) => setCategories(d.categories || [])).catch(() => {});
    api.get('/api/medicines?featured=true').then((d) => setFeatured(d.medicines || [])).catch(() => {});
    api.get('/api/medicines').then((d) => setAllMeds(d.medicines || [])).catch(() => {});
  }, []);

  const topDeals = allMeds
    .filter((m) => Number(m.discount_percent || 0) > 0)
    .concat(featured.filter((m) => !Number(m.discount_percent || 0)))
    .slice(0, 5);

  const popularGrid = featured.slice(0, 10);
  const sidebarCategories = categories.slice(0, 10);
  const tileCategories = categories.slice(0, 8);

  return (
    <div className="max-w-[1200px] mx-auto px-4 py-4 space-y-4">
      {/* Row 1: Classic Jumia 3-column marketplace hero */}
      <section className="flex gap-3 items-stretch">
        {/* Left Category Sidebar */}
        <aside className="hidden lg:flex flex-col w-[220px] shrink-0 bg-white rounded shadow-sm py-2">
          <div className="px-3.5 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-jumia-muted">
            Categories
          </div>
          <nav className="flex-1 divide-y divide-transparent">
            {sidebarCategories.map((cat) => (
              <Link
                key={cat.id}
                to={`/shop?category=${cat.id}`}
                className="flex items-center justify-between px-3.5 py-2 text-[13px] text-ink hover:text-clove hover:bg-jumia-soft/60 transition-colors"
              >
                <span className="truncate">{cat.name}</span>
                <svg className="w-3.5 h-3.5 text-jumia-muted shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            ))}
          </nav>
          <Link
            to="/shop"
            className="mx-3 mt-1 pt-2 border-t border-mist text-xs font-semibold text-clove hover:underline"
          >
            View all {categories.length || ''} categories →
          </Link>
        </aside>

        {/* Central Hero Campaign Banner */}
        <div className="relative flex-1 min-w-0 rounded overflow-hidden shadow-sm h-[290px] sm:h-[360px] lg:h-[396px] bg-clove">
          <img
            src="/images/hero_pharmacy_banner.jpg"
            alt="PharmaCare Kenya medicines, vitamins, and health essentials"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-right"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#8F3F00]/80 via-[#C25A00]/45 to-transparent" />
          <div className="absolute inset-0 flex flex-col justify-center p-6 sm:p-10 max-w-md">
            <p className="text-xs font-semibold uppercase tracking-wider text-white/90 mb-2">
              Fictional pharmacy marketplace
            </p>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-white leading-tight mb-3 [text-wrap:balance]">
              Explore the PharmaCare sample marketplace
            </h1>
            <p className="text-sm text-white/90 mb-5 hidden sm:block">
              Explore fictional stock, cart and order workflows. No medicine sales, payments, clinical advice or delivery.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/shop"
                className="inline-flex items-center justify-center rounded bg-white text-clove hover:bg-jumia-soft px-5 py-2.5 text-sm font-bold shadow-sm transition-colors whitespace-nowrap"
              >
                Browse Samples
              </Link>
              <Link
                to="/prescriptions"
                className="inline-flex items-center justify-center rounded border border-white/80 text-white hover:bg-white/15 px-4 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap"
              >
                Rx Workflow (Locked)
              </Link>
            </div>
          </div>
        </div>

        {/* Right Quick-Action Column */}
        <div className="hidden xl:flex flex-col gap-3 w-[220px] shrink-0">
          <div className="bg-white rounded shadow-sm p-3 flex flex-col justify-between flex-1">
            <div className="space-y-3">
              {QUICK_ACTIONS.map((action) => (
                <Link
                  key={action.to}
                  to={action.to}
                  className="flex items-center gap-3 p-1.5 rounded hover:bg-parchment transition-colors group"
                >
                  <span className="w-9 h-9 rounded-full bg-jumia-soft text-clove flex items-center justify-center shrink-0">
                    {action.icon}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-ink group-hover:text-clove truncate">{action.title}</p>
                    <p className="text-[11px] text-jumia-muted truncate">{action.subtitle}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <Link
            to="/shop"
            className="relative h-[180px] rounded overflow-hidden shadow-sm group bg-white"
          >
            <img
              src="/images/promo_delivery_banner.jpg"
              alt="Pharmacy marketplace pilot"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
            <div className="absolute bottom-3 left-3 right-3 text-white">
              <p className="text-xs font-bold">Order Requests</p>
              <p className="text-[11px] text-white/85">Delivery is not initiated</p>
            </div>
          </Link>
        </div>
      </section>

      {/* Row 2: Compact Category Image Tiles */}
      <section className="bg-white rounded shadow-sm p-3">
        <div className="grid grid-cols-4 md:grid-cols-8 gap-2.5">
          {tileCategories.map((cat) => (
            <Link
              key={cat.id}
              to={`/shop?category=${cat.id}`}
              className="flex flex-col items-center text-center group p-1.5 rounded hover:bg-parchment transition-colors"
            >
              <div className="w-full aspect-square max-w-[84px] rounded overflow-hidden bg-parchment mb-1.5 border border-mist/60">
                <img
                  src={getCategoryImage(cat.id)}
                  alt={cat.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                />
              </div>
              <span className="text-[11px] sm:text-xs font-medium text-ink group-hover:text-clove line-clamp-2 leading-tight">
                {cat.name}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Row 3: Top Deals Shelf */}
      {topDeals.length > 0 && (
        <section className="bg-white rounded shadow-sm overflow-hidden">
          <div className="bg-clove text-white px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              <h2 className="text-base sm:text-lg font-bold">Top Pharmacy Deals</h2>
            </div>
            <Link to="/shop" className="text-xs sm:text-sm font-bold uppercase tracking-wide hover:underline whitespace-nowrap">
              See All →
            </Link>
          </div>
          <div className="p-3 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 bg-parchment/40">
            {topDeals.map((m) => (
              <MedicineCard key={m.id} medicine={m} />
            ))}
          </div>
        </section>
      )}

      {/* Row 4: Popular / Sample Catalog Shelf */}
      <section className="bg-white rounded shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b border-mist flex items-center justify-between">
          <h2 className="text-base sm:text-lg font-bold text-ink">Popular in Kenya</h2>
          <Link to="/shop" className="text-xs sm:text-sm font-bold text-clove uppercase tracking-wide hover:underline whitespace-nowrap">
            See All →
          </Link>
        </div>
        <div className="p-3 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
          {popularGrid.map((m) => (
            <MedicineCard key={m.id} medicine={m} />
          ))}
        </div>
      </section>

      {/* Row 5: Service Guarantee Strip */}
      <section className="bg-white rounded shadow-sm px-4 py-5 grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          {
            title: 'Prescription Review',
            desc: 'Prescription checkout paused',
            icon: (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            ),
          },
          {
            title: 'Delivery Not Live',
            desc: 'No dispatch initiated',
            icon: (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
              </svg>
            ),
          },
          {
            title: 'Pending Order Requests',
            desc: 'No payments collected or delivery initiated',
            icon: (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
              </svg>
            ),
          },
          {
            title: 'Privacy Review',
            desc: 'Pending review before live service',
            icon: (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            ),
          },
        ].map((item) => (
          <div key={item.title} className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-full bg-jumia-soft text-clove flex items-center justify-center shrink-0">
              {item.icon}
            </span>
            <div>
              <p className="text-xs sm:text-sm font-bold text-ink">{item.title}</p>
              <p className="text-[11px] text-jumia-muted">{item.desc}</p>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
