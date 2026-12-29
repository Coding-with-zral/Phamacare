import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';

export default function SellOnPharmaCare() {
  const { user, registerPharmacy } = useAuth();
  const navigate = useNavigate();

  const [pharmacies, setPharmacies] = useState<any[]>([]);
  const [pharmacyName, setPharmacyName] = useState('');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/api/pharmacies').then((d) => setPharmacies(d.pharmacies || [])).catch(() => {});
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await registerPharmacy({
        pharmacyName,
        licenseNumber,
        fullName,
        email,
        phone,
        location,
        description,
        password,
      });
      navigate('/seller');
    } catch (err: any) {
      setError(err.message || 'Could not register pharmacy');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-[1200px] mx-auto px-4 py-6 space-y-6">
      {/* Breadcrumb */}
      <div className="text-xs text-jumia-muted flex items-center gap-1.5">
        <Link to="/" className="hover:text-clove">Home</Link>
        <span>›</span>
        <span className="text-ink font-medium">Sell on PharmaCare</span>
      </div>

      {/* Main 2-column Seller Onboarding */}
      <div className="grid lg:grid-cols-5 gap-6 items-start">
        {/* Left Value Proposition */}
        <div className="lg:col-span-2 bg-white rounded shadow-sm p-6 space-y-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-clove mb-1.5">
              PharmaCare Seller Center
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-ink leading-tight [text-wrap:balance]">
              Grow your pharmacy across Kenya
            </h1>
            <p className="text-sm text-ink/75 mt-2 leading-relaxed">
              List your OTC and prescription medicines, manage stock and pricing in real time, and reach thousands of shoppers looking for trusted pharmacies.
            </p>
          </div>

          <div className="space-y-4 border-t border-mist pt-5">
            {[
              {
                title: 'Easy Medicine Listings',
                desc: 'Add prices, stock quantities, discounts, and prescription flags from one dashboard.',
              },
              {
                title: 'Your Own Storefront',
                desc: 'Shoppers see your pharmacy name on every product card and can browse your full catalog.',
              },
              {
                title: 'Live Order Tracking',
                desc: 'See incoming customer orders containing your medicines the moment they are placed.',
              },
              {
                title: 'Fast M-Pesa Checkout',
                desc: 'Built for Kenya with M-Pesa, debit/credit card, and cash-on-delivery support.',
              },
            ].map((item) => (
              <div key={item.title} className="flex gap-3">
                <span className="w-6 h-6 rounded-full bg-jumia-soft text-clove flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                  ✓
                </span>
                <div>
                  <p className="text-sm font-bold text-ink">{item.title}</p>
                  <p className="text-xs text-jumia-muted leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>

          {user?.role === 'pharmacy' && (
            <Link to="/seller" className="btn-primary w-full uppercase tracking-wide text-xs">
              Go to Seller Center →
            </Link>
          )}
        </div>

        {/* Right Registration Form */}
        <div className="lg:col-span-3 bg-white rounded shadow-sm p-6">
          <div className="flex items-center justify-between border-b border-mist pb-3 mb-5">
            <h2 className="text-lg font-bold text-ink">Register your pharmacy</h2>
            <Link to="/login" className="text-xs font-semibold text-clove hover:underline">
              Already registered? Sign in
            </Link>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">Pharmacy Name *</label>
                <input
                  className="input"
                  placeholder="e.g. GoodLife Westlands Pharmacy"
                  value={pharmacyName}
                  onChange={(e) => setPharmacyName(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">PPB License Number *</label>
                <input
                  className="input"
                  placeholder="e.g. PPB/2025/04821"
                  value={licenseNumber}
                  onChange={(e) => setLicenseNumber(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">Contact Person *</label>
                <input
                  className="input"
                  placeholder="Full name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">Phone Number</label>
                <input
                  className="input"
                  placeholder="07XX XXX XXX"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">Business Email *</label>
                <input
                  className="input"
                  type="email"
                  placeholder="orders@yourpharmacy.co.ke"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">Town / Area</label>
                <input
                  className="input"
                  placeholder="e.g. Westlands, Nairobi"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink mb-1">Short Store Description</label>
              <textarea
                className="input"
                rows={2}
                placeholder="Tell shoppers what you specialize in (delivery hours, specialties, etc.)"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink mb-1">Account Password *</label>
              <input
                className="input"
                type="password"
                minLength={8}
                placeholder="Minimum 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {error && <p className="text-xs font-medium text-[#B91C1C]">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3 text-xs uppercase tracking-wider disabled:opacity-50"
            >
              {loading ? 'Creating Seller Account…' : 'Open My Pharmacy Store'}
            </button>
          </form>
        </div>
      </div>

      {/* Partner Pharmacies Directory */}
      {pharmacies.length > 0 && (
        <section className="bg-white rounded shadow-sm overflow-hidden">
          <div className="px-5 py-3.5 border-b border-mist">
            <h2 className="text-base font-bold text-ink">Partner Pharmacies on PharmaCare</h2>
          </div>
          <div className="p-4 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {pharmacies.map((p) => (
              <Link
                key={p.id}
                to={`/shop?pharmacy=${p.id}`}
                className="border border-mist rounded p-4 hover:border-clove hover:shadow-sm transition-all flex flex-col gap-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-bold text-ink truncate">{p.name}</p>
                  <span className="text-[11px] font-semibold text-clove2 shrink-0">Verified</span>
                </div>
                <p className="text-xs text-jumia-muted">{p.location || 'Kenya'}</p>
                {p.description && <p className="text-xs text-ink/75 line-clamp-2 mt-1">{p.description}</p>}
                <p className="text-xs font-semibold text-clove mt-auto pt-2 tabular-nums">
                  {p.medicine_count || 0} medicines listed →
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
