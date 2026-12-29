import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import { getMedicineImage } from '../utils/productImage';

export default function MedicineCard({ medicine }: { medicine: any }) {
  const { addItem } = useCart();
  const { user } = useAuth();
  const { toggle, isInWishlist } = useWishlist();
  const navigate = useNavigate();
  const [added, setAdded] = useState(false);

  const discount = Number(medicine.discount_percent || 0);
  const finalPrice = medicine.price * (1 - discount / 100);
  const liked = isInWishlist(medicine.id);
  const imgSrc = getMedicineImage(medicine);

  async function handleAdd(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (medicine.requires_prescription) return;
    if (!user) return navigate('/login');
    await addItem(medicine.id, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  }

  async function handleWishlist(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!user) return navigate('/login');
    await toggle(medicine.id);
  }

  return (
    <Link
      to={`/product/${medicine.id}`}
      className="bg-white rounded p-2.5 flex flex-col group relative border border-transparent hover:border-mist hover:shadow-lg hover:-translate-y-0.5 transition-all duration-150"
    >
      {/* Discount badge */}
      {discount > 0 && (
        <span className="absolute top-2 left-2 z-10 bg-jumia-soft text-clove text-[11px] font-bold px-1.5 py-0.5 rounded tabular-nums">
          -{discount}%
        </span>
      )}

      {/* Wishlist toggle */}
      <button
        onClick={handleWishlist}
        className="absolute top-2 right-2 z-10 w-7 h-7 rounded-full bg-white/90 hover:bg-jumia-soft flex items-center justify-center transition-colors shadow-sm"
        aria-label={liked ? 'Remove from wishlist' : 'Add to wishlist'}
      >
        <svg
          className={`w-4 h-4 ${liked ? 'text-clove fill-clove' : 'text-jumia-muted hover:text-clove'}`}
          fill={liked ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth={1.8}
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
          />
        </svg>
      </button>

      {/* Studio product image */}
      <div className="aspect-square bg-white rounded mb-2 overflow-hidden flex items-center justify-center">
        <img
          src={imgSrc}
          alt={medicine.brand_name}
          referrerPolicy="no-referrer"
          className="w-full h-full object-contain p-2 group-hover:scale-105 transition-transform duration-200"
        />
      </div>

      {/* Unboxed quiet classification line */}
      <div className="text-[11px] font-medium mb-0.5 truncate">
        {medicine.requires_prescription ? (
          <span className="text-[#B91C1C]">Rx Sample · Locked</span>
        ) : (
          <span className="text-clove2">Fictional Stock</span>
        )}
      </div>

      {/* Product title */}
      <h3 className="text-sm font-medium text-ink leading-snug line-clamp-2 min-h-[2.45rem] group-hover:text-clove transition-colors">
        {medicine.brand_name}
        {medicine.strength ? ` ${medicine.strength}` : ''}
      </h3>

      {/* Price block */}
      <div className="mt-1.5 flex items-baseline gap-2">
        <span className="text-base font-bold text-ink tabular-nums">
          KSh {Math.round(finalPrice).toLocaleString()}
        </span>
        {discount > 0 && (
          <span className="text-xs text-jumia-muted line-through tabular-nums">
            KSh {Math.round(medicine.price).toLocaleString()}
          </span>
        )}
      </div>

      {/* Rating row */}
      <div className="flex items-center gap-1 mt-1 min-h-[1rem]">
        {medicine.rating > 0 ? (
          <>
            <span className="text-xs text-clove tracking-tighter">
              {'★'.repeat(Math.round(medicine.rating))}
              <span className="text-mist">{'★'.repeat(Math.max(0, 5 - Math.round(medicine.rating)))}</span>
            </span>
            <span className="text-[11px] text-jumia-muted tabular-nums">({Number(medicine.rating).toFixed(1)})</span>
          </>
        ) : (
          <span className="text-[11px] text-jumia-muted">{medicine.generic_name || medicine.dosage_form || 'Verified'}</span>
        )}
      </div>

      {/* Seller attribution */}
      <p className="text-[11px] text-jumia-muted truncate mb-2.5">
        {medicine.pharmacy_name ? `Sample seller: ${medicine.pharmacy_name}` : 'PharmaCare Sample'}
      </p>

      {/* Crisp full-width orange CTA */}
      <button
        onClick={handleAdd}
        disabled={Boolean(medicine.requires_prescription)}
        className={`mt-auto w-full py-2 rounded text-xs font-bold uppercase tracking-wide transition-colors duration-150 ${
          added
            ? 'bg-clove2 text-white'
            : 'bg-clove hover:bg-jumia-hover text-white shadow-sm'
        }`}
      >
        {medicine.requires_prescription ? 'Locked Sample' : added ? 'Added to Cart' : 'Add to Cart'}
      </button>
    </Link>
  );
}
