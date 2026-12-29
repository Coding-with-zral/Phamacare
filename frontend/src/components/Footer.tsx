import { useState } from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  }

  return (
    <footer className="mt-12 text-white/80">
      {/* Upper dark strip matching Jumia newsletter band */}
      <div className="bg-jumia-darker">
        <div className="max-w-[1200px] mx-auto px-4 py-8 grid md:grid-cols-3 gap-6 items-center">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-clove text-white">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M19 11h-6V5h-2v6H5v2h6v6h2v-6h6z" />
              </svg>
            </span>
            <span className="text-2xl font-extrabold tracking-tight text-white">
              Pharma<span className="text-clove">Care</span>
            </span>
          </div>

          <div className="md:col-span-2">
            <p className="text-xs font-bold uppercase tracking-wider text-white mb-1">
              New to PharmaCare?
            </p>
            <p className="text-xs text-white/60 mb-3">
              Subscribe for health tips, seasonal wellness offers, and coupon codes.
            </p>
            {subscribed ? (
              <p className="text-sm font-medium text-clove">
                Thanks for subscribing! Check out WELCOME10 at checkout for 10% off.
              </p>
            ) : (
              <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2 max-w-lg">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter email address"
                  className="flex-1 h-10 px-3.5 rounded bg-white text-sm text-ink placeholder:text-jumia-muted focus:outline-none focus:ring-2 focus:ring-clove"
                />
                <button
                  type="submit"
                  className="h-10 px-5 rounded border border-white/60 text-white text-xs font-bold uppercase tracking-wider hover:border-clove hover:text-clove transition-colors shrink-0"
                >
                  Subscribe
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Main charcoal link columns */}
      <div className="bg-jumia-dark">
        <div className="max-w-[1200px] mx-auto px-4 py-10 grid grid-cols-2 md:grid-cols-4 gap-8 text-xs">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-3">Need Help?</h3>
            <ul className="space-y-2 text-white/70">
              <li><Link to="/prescriptions" className="hover:text-white transition-colors">How to Upload Prescription</Link></li>
              <li><Link to="/dashboard" className="hover:text-white transition-colors">Track Your Order</Link></li>
              <li><Link to="/interactions" className="hover:text-white transition-colors">Drug Interaction Checker</Link></li>
              <li><Link to="/blog" className="hover:text-white transition-colors">Health Advice Blog</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-3">Shop Categories</h3>
            <ul className="space-y-2 text-white/70">
              <li><Link to="/shop?category=cat_pain_killers" className="hover:text-white transition-colors">Pain Killers</Link></li>
              <li><Link to="/shop?category=cat_antibiotics" className="hover:text-white transition-colors">Antibiotics</Link></li>
              <li><Link to="/shop?category=cat_vitamins" className="hover:text-white transition-colors">Vitamins &amp; Supplements</Link></li>
              <li><Link to="/shop?category=cat_children" className="hover:text-white transition-colors">Children's Medicine</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-3">About PharmaCare</h3>
            <ul className="space-y-2 text-white/70">
              <li><Link to="/sell" className="hover:text-white transition-colors font-semibold text-clove">Sell on PharmaCare</Link></li>
              <li><Link to="/shop" className="hover:text-white transition-colors">Pharmacy Directory</Link></li>
              <li><Link to="/prescriptions" className="hover:text-white transition-colors">Prescription Policy</Link></li>
              <li><Link to="/" className="hover:text-white transition-colors">Terms of Service</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-3">Payment &amp; Delivery</h3>
            <ul className="space-y-2 text-white/70">
              <li>M-Pesa preference (not live)</li>
              <li>Card preference (not live)</li>
              <li>Cash on delivery preference (not arranged)</li>
              <li>Delivery is not initiated</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10 text-center text-[11px] text-white/50 py-4 px-4">
          © {new Date().getFullYear()} PharmaCare Kenya. Pending-order pilot; no payment or dispatch.
        </div>
      </div>
    </footer>
  );
}
