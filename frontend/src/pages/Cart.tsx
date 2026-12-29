import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { getMedicineImage } from '../utils/productImage';

export default function Cart() {
  const { items, subtotal, removeItem, addItem } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const needsRx = items.some((i) => i.requires_prescription);
  const freeDeliveryThreshold = 3000;
  const remaining = Math.max(0, freeDeliveryThreshold - subtotal);
  const deliveryFee = subtotal > freeDeliveryThreshold ? 0 : 200;

  return (
    <div className="max-w-[1200px] mx-auto px-4 py-6">
      {items.length === 0 ? (
        <div className="bg-white rounded shadow-sm text-center py-16 px-4">
          <p className="text-lg font-bold text-ink mb-2">Your cart is empty!</p>
          <p className="text-sm text-jumia-muted mb-6">Browse our medicines and discover great pharmacy deals.</p>
          <Link to="/shop" className="btn-primary uppercase tracking-wide text-xs">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-4 items-start">
          {/* Cart items list */}
          <div className="lg:col-span-2 bg-white rounded shadow-sm overflow-hidden">
            <div className="px-4 py-3 border-b border-mist flex items-center justify-between">
              <h1 className="text-base font-bold text-ink">
                Cart ({items.reduce((sum, i) => sum + i.quantity, 0)})
              </h1>
              {remaining > 0 ? (
                <p className="text-xs text-jumia-muted tabular-nums">
                  Add <span className="font-bold text-clove">KSh {Math.round(remaining).toLocaleString()}</span> for free delivery
                </p>
              ) : (
                <p className="text-xs font-semibold text-clove2">Free delivery unlocked!</p>
              )}
            </div>

            <div className="divide-y divide-mist">
              {items.map((item) => {
                const unitPrice = item.price * (1 - (item.discount_percent || 0) / 100);
                return (
                  <div key={item.cart_item_id} className="p-4 flex gap-4 items-start">
                    <Link
                      to={`/product/${item.id}`}
                      className="w-20 h-20 bg-white border border-mist/60 rounded flex items-center justify-center shrink-0 overflow-hidden"
                    >
                      <img
                        src={getMedicineImage(item)}
                        alt={item.brand_name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain p-1"
                      />
                    </Link>

                    <div className="flex-1 min-w-0">
                      <Link to={`/product/${item.id}`} className="text-sm font-semibold text-ink hover:text-clove line-clamp-2">
                        {item.brand_name}
                      </Link>
                      {item.requires_prescription === 1 && (
                        <p className="text-xs text-[#B91C1C] font-medium mt-0.5">Prescription required</p>
                      )}
                      <button
                        onClick={() => removeItem(item.id)}
                        className="mt-3 text-xs font-semibold text-clove hover:underline uppercase tracking-wide"
                      >
                        Remove
                      </button>
                    </div>

                    <div className="flex flex-col items-end gap-3 shrink-0">
                      <p className="text-base font-bold text-ink tabular-nums">
                        KSh {Math.round(unitPrice * item.quantity).toLocaleString()}
                      </p>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => addItem(item.id, -1)}
                          className="w-7 h-7 rounded bg-clove hover:bg-jumia-hover text-white font-bold flex items-center justify-center"
                          aria-label="Decrease quantity"
                        >
                          −
                        </button>
                        <span className="w-6 text-center text-sm font-semibold tabular-nums">{item.quantity}</span>
                        <button
                          onClick={() => addItem(item.id, 1)}
                          className="w-7 h-7 rounded bg-clove hover:bg-jumia-hover text-white font-bold flex items-center justify-center"
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Sticky Cart Summary */}
          <aside className="bg-white rounded shadow-sm p-4 lg:sticky lg:top-28">
            <h2 className="text-xs font-bold uppercase tracking-wider text-ink border-b border-mist pb-2.5 mb-3">
              Cart Summary
            </h2>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-ink/80">Subtotal</span>
              <span className="font-bold text-ink tabular-nums">KSh {Math.round(subtotal).toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-xs text-jumia-muted mb-4">
              <span>Delivery</span>
              <span>{deliveryFee === 0 ? 'Free' : `KSh ${deliveryFee}`}</span>
            </div>
            <div className="flex justify-between text-base font-extrabold text-ink border-t border-mist pt-3 mb-4">
              <span>Total</span>
              <span className="tabular-nums">KSh {Math.round(subtotal + deliveryFee).toLocaleString()}</span>
            </div>
            {needsRx && (
              <p className="text-xs text-[#B91C1C] bg-[#FEF2F2] rounded p-2.5 mb-4">
                One or more items need an approved prescription at checkout.
              </p>
            )}
            <button
              onClick={() => (user ? navigate('/checkout') : navigate('/login'))}
              className="btn-primary w-full uppercase tracking-wide text-xs py-3"
            >
              Checkout (KSh {Math.round(subtotal + deliveryFee).toLocaleString()})
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}
