import { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import MedicineCard from '../components/MedicineCard';
import { getMedicineImage } from '../utils/productImage';

export default function ProductDetail() {
  const { id } = useParams();
  const [medicine, setMedicine] = useState<any>(null);
  const [similar, setSimilar] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [reviewStats, setReviewStats] = useState({ count: 0, avg: 0 });
  const [qty, setQty] = useState(1);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewMsg, setReviewMsg] = useState('');
  const [added, setAdded] = useState(false);
  const { addItem } = useCart();
  const { user } = useAuth();
  const { toggle, isInWishlist } = useWishlist();
  const navigate = useNavigate();

  useEffect(() => {
    setMedicine(null);
    api.get(`/api/medicines/${id}`).then((d) => {
      setMedicine(d.medicine);
      setSimilar(d.similar || []);
    }).catch(() => {});
    api.get(`/api/reviews/${id}`).then((d) => {
      setReviews(d.reviews || []);
      setReviewStats(d.stats || { count: 0, avg: 0 });
    }).catch(() => {});
  }, [id]);

  if (!medicine) {
    return (
      <div className="max-w-[1200px] mx-auto px-4 py-8">
        <div className="bg-white rounded shadow-sm p-8 text-sm text-jumia-muted">Loading product details…</div>
      </div>
    );
  }

  const discount = Number(medicine.discount_percent || 0);
  const finalPrice = medicine.price * (1 - discount / 100);
  const liked = isInWishlist(medicine.id);
  const imgSrc = getMedicineImage(medicine);

  async function handleAdd() {
    if (!user) return navigate('/login');
    await addItem(medicine.id, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  }

  async function handleWishlist() {
    if (!user) return navigate('/login');
    await toggle(medicine.id);
  }

  async function submitReview() {
    if (!user) return navigate('/login');
    setReviewMsg('');
    try {
      await api.post('/api/reviews', { medicineId: medicine.id, rating, comment: comment || undefined });
      setReviewMsg('Review submitted!');
      setComment('');
      setRating(5);
      const d = await api.get(`/api/reviews/${id}`);
      setReviews(d.reviews || []);
      setReviewStats(d.stats || { count: 0, avg: 0 });
    } catch (e: any) {
      setReviewMsg(e.message || 'Failed to submit review');
    }
  }

  return (
    <div className="max-w-[1200px] mx-auto px-4 py-4 space-y-4">
      {/* Breadcrumb */}
      <div className="text-xs text-jumia-muted flex items-center gap-1.5">
        <Link to="/" className="hover:text-clove">Home</Link>
        <span>›</span>
        <Link to="/shop" className="hover:text-clove">Shop</Link>
        <span>›</span>
        <span className="text-ink font-medium truncate">{medicine.brand_name}</span>
      </div>

      {/* Main PDP grid */}
      <div className="grid lg:grid-cols-4 gap-4 items-start">
        <div className="lg:col-span-3 bg-white rounded shadow-sm p-5 grid md:grid-cols-2 gap-8">
          <div className="aspect-square bg-white rounded border border-mist/60 flex items-center justify-center overflow-hidden p-4">
            <img
              src={imgSrc}
              alt={medicine.brand_name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain"
            />
          </div>

          <div className="flex flex-col">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold mb-1">
                  {medicine.requires_prescription ? (
                    <span className="text-[#B91C1C]">Prescription Required</span>
                  ) : (
                    <span className="text-clove2">Over-the-Counter (OTC)</span>
                  )}
                </p>
                <h1 className="text-2xl font-bold text-ink leading-tight">
                  {medicine.brand_name}
                  {medicine.strength ? ` ${medicine.strength}` : ''}
                </h1>
              </div>
              <button
                onClick={handleWishlist}
                className="p-2 rounded-full hover:bg-jumia-soft transition-colors shrink-0"
                aria-label={liked ? 'Remove from wishlist' : 'Add to wishlist'}
              >
                <svg
                  className={`w-5 h-5 ${liked ? 'text-clove fill-clove' : 'text-jumia-muted'}`}
                  fill={liked ? 'currentColor' : 'none'}
                  stroke="currentColor"
                  strokeWidth={1.8}
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </button>
            </div>

            <p className="text-xs text-jumia-muted mt-1">
              {[medicine.generic_name, medicine.manufacturer, medicine.dosage_form].filter(Boolean).join(' · ')}
            </p>

            {(reviewStats.count > 0 || medicine.rating > 0) && (
              <div className="flex items-center gap-1.5 mt-2">
                <span className="text-sm text-clove">
                  {'★'.repeat(Math.round(reviewStats.count > 0 ? reviewStats.avg : medicine.rating))}
                </span>
                <span className="text-xs text-jumia-muted tabular-nums">
                  {reviewStats.count > 0
                    ? `${reviewStats.avg.toFixed(1)} (${reviewStats.count} verified reviews)`
                    : `${Number(medicine.rating).toFixed(1)} rating`}
                </span>
              </div>
            )}

            <div className="border-t border-b border-mist py-3 my-4">
              <div className="flex items-center gap-3">
                <span className="text-2xl font-extrabold text-ink tabular-nums">
                  KSh {Math.round(finalPrice).toLocaleString()}
                </span>
                {discount > 0 && (
                  <>
                    <span className="text-sm text-jumia-muted line-through tabular-nums">
                      KSh {Math.round(medicine.price).toLocaleString()}
                    </span>
                    <span className="bg-jumia-soft text-clove text-xs font-bold px-2 py-0.5 rounded tabular-nums">
                      -{discount}%
                    </span>
                  </>
                )}
              </div>
              <p className="text-xs text-clove2 font-medium mt-1">
                {medicine.stock_quantity > 0 ? `${medicine.stock_quantity} units in stock` : 'Out of stock'}
              </p>
            </div>

            <p className="text-sm text-ink/80 mb-5 leading-relaxed">{medicine.description}</p>

            <div className="flex items-center gap-3 mt-auto">
              <div className="flex items-center border border-[#D4D4D8] rounded bg-white">
                <button
                  onClick={() => setQty(Math.max(1, qty - 1))}
                  className="w-9 h-10 flex items-center justify-center hover:bg-parchment font-bold"
                >
                  −
                </button>
                <span className="w-8 text-center text-sm font-semibold tabular-nums">{qty}</span>
                <button
                  onClick={() => setQty(qty + 1)}
                  className="w-9 h-10 flex items-center justify-center hover:bg-parchment font-bold"
                >
                  +
                </button>
              </div>
              <button
                onClick={handleAdd}
                className={`flex-1 h-10 rounded font-bold text-xs uppercase tracking-wider text-white shadow-sm transition-colors ${
                  added ? 'bg-clove2' : 'bg-clove hover:bg-jumia-hover'
                }`}
              >
                {added ? 'Added to Cart' : 'Add to Cart'}
              </button>
            </div>

            {medicine.requires_prescription === 1 && (
              <p className="text-xs text-[#B91C1C] bg-[#FEF2F2] rounded p-3 mt-4">
                Valid prescription required.{' '}
                <Link to="/prescriptions" className="font-semibold underline">Upload your prescription</Link>{' '}
                before completing checkout.
              </p>
            )}
          </div>
        </div>

        {/* Right delivery & safety sidebar */}
        <aside className="bg-white rounded shadow-sm p-4 space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-ink border-b border-mist pb-2">
            Delivery &amp; Care
          </h2>
          <div className="space-y-3 text-xs">
            <div className="border-b border-mist pb-3">
              <p className="text-[11px] uppercase tracking-wider text-jumia-muted font-bold">Sold by</p>
              {medicine.pharmacy_id && medicine.pharmacy_name ? (
                <Link
                  to={`/shop?pharmacy=${medicine.pharmacy_id}`}
                  className="font-bold text-clove hover:underline block mt-0.5"
                >
                  {medicine.pharmacy_name}
                </Link>
              ) : (
                <p className="font-bold text-ink mt-0.5">PharmaCare Official</p>
              )}
              {medicine.pharmacy_location && (
                <p className="text-jumia-muted">{medicine.pharmacy_location}</p>
              )}
              {medicine.pharmacy_license && (
                <p className="text-[11px] text-clove2 font-medium mt-0.5">PPB Lic: {medicine.pharmacy_license}</p>
              )}
            </div>
            <div>
              <p className="font-bold text-ink">Same-Day Nairobi Delivery</p>
              <p className="text-jumia-muted">KSh 200 standard · Free over KSh 3,000</p>
            </div>
            <div>
              <p className="font-bold text-ink">Pharmacist Verified</p>
              <p className="text-jumia-muted">Dispensed by licensed PPB pharmacists</p>
            </div>
            <div>
              <p className="font-bold text-ink">Flexible Payment</p>
              <p className="text-jumia-muted">Payment preferences only; no payment collected or delivery arranged</p>
            </div>
            <Link to="/interactions" className="block pt-2 border-t border-mist font-semibold text-clove hover:underline">
              Check drug interactions →
            </Link>
          </div>
        </aside>
      </div>

      {/* Clinical Details Card */}
      <section className="bg-white rounded shadow-sm p-5">
        <h2 className="text-base font-bold text-ink border-b border-mist pb-3 mb-4">Product Details</h2>
        <div className="grid md:grid-cols-2 gap-6 text-sm">
          {[
            ['Uses', medicine.uses],
            ['Dosage Instructions', medicine.dosage_instructions],
            ['Side Effects', medicine.side_effects],
            ['Warnings', medicine.warnings],
            ['Storage Conditions', medicine.storage_conditions],
          ]
            .filter(([, v]) => v)
            .map(([label, value]) => (
              <div key={label}>
                <h3 className="text-xs font-bold uppercase tracking-wider text-jumia-muted mb-1">{label}</h3>
                <p className="text-ink/85 leading-relaxed">{value}</p>
              </div>
            ))}
        </div>
      </section>

      {/* Customer Reviews */}
      <section className="bg-white rounded shadow-sm p-5">
        <h2 className="text-base font-bold text-ink border-b border-mist pb-3 mb-4">Verified Customer Reviews</h2>
        <div className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-1 space-y-3">
            <p className="text-sm font-semibold text-ink">Write a review</p>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((s) => (
                <button
                  key={s}
                  onClick={() => setRating(s)}
                  className={`text-2xl ${s <= rating ? 'text-clove' : 'text-mist'}`}
                >
                  ★
                </button>
              ))}
            </div>
            <textarea
              className="input"
              rows={3}
              placeholder="Share your experience (optional)"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
            <button onClick={submitReview} className="btn-primary !py-2 text-xs uppercase tracking-wide">
              Submit Review
            </button>
            {reviewMsg && <p className="text-xs text-clove2 font-medium">{reviewMsg}</p>}
          </div>

          <div className="md:col-span-2 space-y-3">
            {reviews.length === 0 && (
              <p className="text-sm text-jumia-muted">No reviews yet. Be the first to review this medicine.</p>
            )}
            {reviews.map((r) => (
              <div key={r.id} className="border-b border-mist pb-3 last:border-b-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm text-clove">{'★'.repeat(r.rating)}</span>
                  <span className="text-xs font-bold text-ink">{r.reviewer_name}</span>
                  <span className="text-xs text-jumia-muted">{new Date(r.created_at).toLocaleDateString()}</span>
                </div>
                {r.comment && <p className="text-sm text-ink/80">{r.comment}</p>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {similar.length > 0 && (
        <section className="bg-white rounded shadow-sm overflow-hidden">
          <div className="px-4 py-3 border-b border-mist">
            <h2 className="text-base font-bold text-ink">Customers also viewed</h2>
          </div>
          <div className="p-3 grid grid-cols-2 sm:grid-cols-4 gap-3">
            {similar.map((m) => (
              <MedicineCard key={m.id} medicine={m} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
