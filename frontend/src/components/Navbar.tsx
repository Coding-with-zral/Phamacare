import { Link, useNavigate } from 'react-router-dom';
import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const [query, setQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [showPromo, setShowPromo] = useState(true);
  const accountRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  function onSearch(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    navigate(trimmed ? `/shop?search=${encodeURIComponent(trimmed)}` : '/shop');
    setMobileOpen(false);
  }

  return (
    <header className="sticky top-0 z-40 shadow-sm">
      {/* Slim top promotional strip (dismissible) */}
      {showPromo && (
        <div className="bg-clove text-white">
          <div className="max-w-[1200px] mx-auto px-4 h-8 flex items-center justify-between text-xs font-medium gap-4">
            <Link to="/shop" className="truncate hover:underline">
              Synthetic sample only · No actual purchases or delivery
            </Link>
            <div className="flex items-center gap-3 shrink-0">
              <Link to={user?.role === 'pharmacy' ? '/seller' : '/sell'} className="font-bold hover:underline whitespace-nowrap">
                {user?.role === 'pharmacy' ? 'Seller Center' : 'Sell on PharmaCare'}
              </Link>
              <button
                onClick={() => setShowPromo(false)}
                className="text-white/85 hover:text-white px-1"
                aria-label="Dismiss announcement"
              >
                ×
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Jumia-style white search header */}
      <div className="bg-white border-b border-mist">
        <div className="max-w-[1200px] mx-auto px-4 h-16 flex items-center gap-4 lg:gap-6">
          {/* Mobile menu button */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-1.5 -ml-1.5 text-ink hover:text-clove"
            aria-label="Toggle menu"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              {mobileOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>

          {/* Brand wordmark */}
          <Link to="/" className="flex items-center gap-1.5 shrink-0 whitespace-nowrap">
            <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-clove text-white">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M19 11h-6V5h-2v6H5v2h6v6h2v-6h6z" />
              </svg>
            </span>
            <span className="text-xl sm:text-2xl font-extrabold tracking-tight text-ink">
              Pharma<span className="text-clove">Care</span>
            </span>
          </Link>

          {/* Central Jumia search bar */}
          <form onSubmit={onSearch} className="hidden md:flex flex-1 max-w-2xl items-center gap-2">
            <div className="relative flex-1">
              <svg
                className="w-4 h-4 text-jumia-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35m1.85-5.15a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full h-10 pl-9 pr-3 rounded border border-[#C7C7CD] bg-white text-sm text-ink placeholder:text-jumia-muted focus:outline-none focus:border-clove focus:ring-1 focus:ring-clove"
                placeholder="Search medicines, brands and categories"
              />
            </div>
            <button
              type="submit"
              className="h-10 px-5 rounded bg-clove hover:bg-jumia-hover text-white text-xs font-bold uppercase tracking-wider shadow-sm transition-colors whitespace-nowrap shrink-0"
            >
              Search
            </button>
          </form>

          {/* Right action controls */}
          <div className="ml-auto md:ml-0 flex items-center gap-2 sm:gap-4 shrink-0">
            {/* Account dropdown */}
            <div className="relative hidden md:block" ref={accountRef}>
              <button
                onClick={() => setAccountOpen(!accountOpen)}
                className="flex items-center gap-1.5 text-sm font-medium text-ink hover:text-clove px-2 py-1.5 rounded transition-colors whitespace-nowrap shrink-0"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                <span className="max-w-[110px] truncate">
                  {user ? (user.fullName || user.full_name || 'Account').split(' ')[0] : 'Account'}
                </span>
                <svg className="w-3.5 h-3.5 opacity-70" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {accountOpen && (
                <div className="absolute right-0 top-full mt-1.5 w-52 bg-white rounded shadow-lg border border-mist py-2 z-50 text-sm">
                  {user ? (
                    <>
                      <div className="px-4 py-2 border-b border-mist">
                        <p className="font-semibold text-ink truncate">{user.fullName || user.full_name}</p>
                        <p className="text-xs text-jumia-muted truncate">{user.email}</p>
                      </div>
                      <Link to="/dashboard" onClick={() => setAccountOpen(false)} className="block px-4 py-2 hover:bg-parchment hover:text-clove">My Orders</Link>
                      <Link to="/prescriptions" onClick={() => setAccountOpen(false)} className="block px-4 py-2 hover:bg-parchment hover:text-clove">Prescription feature disabled</Link>
                      <Link to="/wishlist" onClick={() => setAccountOpen(false)} className="block px-4 py-2 hover:bg-parchment hover:text-clove">Saved Items</Link>
                      <Link to="/profile" onClick={() => setAccountOpen(false)} className="block px-4 py-2 hover:bg-parchment hover:text-clove">Sample profile (disabled)</Link>
                      {(user.role === 'pharmacy' || user.role === 'admin') && (
                        <Link to="/seller" onClick={() => setAccountOpen(false)} className="block px-4 py-2 font-semibold text-clove hover:bg-parchment">Seller Center</Link>
                      )}
                      {(user.role === 'pharmacist' || user.role === 'admin') && (
                        <Link to="/pharmacist" onClick={() => setAccountOpen(false)} className="block px-4 py-2 hover:bg-parchment hover:text-clove">Pharmacist Queue</Link>
                      )}
                      {user.role === 'admin' && (
                        <>
                          <Link to="/admin" onClick={() => setAccountOpen(false)} className="block px-4 py-2 hover:bg-parchment hover:text-clove">Admin Dashboard</Link>
                          <Link to="/admin/inventory" onClick={() => setAccountOpen(false)} className="block px-4 py-2 hover:bg-parchment hover:text-clove">Inventory</Link>
                        </>
                      )}
                      <div className="border-t border-mist mt-1 pt-1 px-3">
                        <button
                          onClick={() => { logout(); setAccountOpen(false); }}
                          className="w-full text-center py-2 text-xs font-bold uppercase tracking-wider text-clove hover:bg-jumia-soft rounded"
                        >
                          Demo session
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="px-3 py-1 space-y-2">
                      <Link
                        to="/login"
                        onClick={() => setAccountOpen(false)}
                        className="btn-primary w-full !py-2 text-xs uppercase tracking-wider"
                      >
                        Accounts disabled
                      </Link>
                      <Link
                        to="/register"
                        onClick={() => setAccountOpen(false)}
                        className="block text-center text-xs font-medium text-clove hover:underline py-1"
                      >
                        No signup
                      </Link>
                      <div className="border-t border-mist pt-2 text-ink/80">
                        <Link to="/prescriptions" onClick={() => setAccountOpen(false)} className="block px-1 py-1.5 hover:text-clove">Prescription sample (locked)</Link>
                        <Link to="/sell" onClick={() => setAccountOpen(false)} className="block px-1 py-1.5 font-semibold text-clove hover:underline">Sell on PharmaCare</Link>
                        <Link to="/interactions" onClick={() => setAccountOpen(false)} className="block px-1 py-1.5 hover:text-clove">Clinical feature (disabled)</Link>
                        <Link to="/blog" onClick={() => setAccountOpen(false)} className="block px-1 py-1.5 hover:text-clove">Health advice (disabled)</Link>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Upload Rx quick link */}
            <Link
              to="/prescriptions"
              className="hidden lg:flex items-center gap-1.5 text-sm font-medium text-ink hover:text-clove px-2 py-1.5 rounded transition-colors whitespace-nowrap shrink-0"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <span>Upload Rx</span>
            </Link>

            {/* Cart link */}
            <Link
              to="/cart"
              className="flex items-center gap-1.5 text-sm font-medium text-ink hover:text-clove px-2 py-1.5 rounded transition-colors whitespace-nowrap shrink-0"
              aria-label={`Cart with ${count} items`}
            >
              <span className="relative">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                {count > 0 && (
                  <span className="absolute -top-2 -right-2 bg-clove text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] px-1 flex items-center justify-center tabular-nums">
                    {count}
                  </span>
                )}
              </span>
              <span className="hidden sm:inline">Cart</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Mobile drawer menu */}
      {mobileOpen && (
        <div className="md:hidden border-b border-mist bg-white px-4 py-4 space-y-3 shadow-md">
          <form onSubmit={onSearch} className="flex gap-2">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="input flex-1 !py-2"
              placeholder="Search medicines..."
            />
            <button type="submit" className="btn-primary !px-4 !py-2 text-xs uppercase">Go</button>
          </form>
          <div className="divide-y divide-mist text-sm font-medium text-ink">
            <div className="py-2 space-y-2">
              <Link to="/shop" className="block hover:text-clove" onClick={() => setMobileOpen(false)}>All Medicines</Link>
              <Link to="/sell" className="block font-semibold text-clove" onClick={() => setMobileOpen(false)}>Sell on PharmaCare</Link>
              <Link to="/prescriptions" className="block hover:text-clove" onClick={() => setMobileOpen(false)}>Prescription sample (locked)</Link>
              <Link to="/interactions" className="block hover:text-clove" onClick={() => setMobileOpen(false)}>Drug Interaction Check</Link>
              <Link to="/blog" className="block hover:text-clove" onClick={() => setMobileOpen(false)}>Health advice (disabled)</Link>
            </div>
            <div className="py-2 space-y-2">
              {user ? (
                <>
                  <Link to="/dashboard" className="block hover:text-clove" onClick={() => setMobileOpen(false)}>My Orders</Link>
                  {user.role === 'pharmacy' && <Link to="/seller" className="block font-semibold text-clove" onClick={() => setMobileOpen(false)}>Seller Center</Link>}
                  <Link to="/wishlist" className="block hover:text-clove" onClick={() => setMobileOpen(false)}>Saved Items</Link>
                  <Link to="/profile" className="block hover:text-clove" onClick={() => setMobileOpen(false)}>Profile</Link>
                  {user.role === 'pharmacist' && <Link to="/pharmacist" className="block hover:text-clove" onClick={() => setMobileOpen(false)}>Pharmacist</Link>}
                  {user.role === 'admin' && <Link to="/admin" className="block hover:text-clove" onClick={() => setMobileOpen(false)}>Admin</Link>}
                  {user.role === 'admin' && <Link to="/admin/inventory" className="block hover:text-clove" onClick={() => setMobileOpen(false)}>Inventory</Link>}
                  <button
                    onClick={() => { logout(); setMobileOpen(false); }}
                    className="block text-sienna font-semibold pt-1"
                  >
                    Demo session
                  </button>
                </>
              ) : (
                <div className="flex gap-2 pt-1">
                  <Link to="/login" className="btn-primary flex-1 !py-2 text-xs" onClick={() => setMobileOpen(false)}>Accounts disabled</Link>
                  <Link to="/register" className="btn-secondary flex-1 !py-2 text-xs" onClick={() => setMobileOpen(false)}>Register</Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
