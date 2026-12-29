import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useCart } from '../context/CartContext';

export default function Checkout() {
  const { items, subtotal, refresh } = useCart();
  const navigate = useNavigate();
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('mpesa');
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [prescriptionId, setPrescriptionId] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [couponMsg, setCouponMsg] = useState('');
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState('');

  const needsRx = items.some((i) => i.requires_prescription);
  const deliveryFee = subtotal > 3000 ? 0 : 200;
  const couponAmount = subtotal * (couponDiscount / 100);
  const total = subtotal - couponAmount + deliveryFee;

  useEffect(() => {
    if (needsRx) {
      api.get('/api/prescriptions/mine').then((d) =>
        setPrescriptions((d.prescriptions || []).filter((p: any) => p.status === 'approved'))
      ).catch(() => {});
    }
  }, [needsRx]);

  async function applyCoupon() {
    setCouponMsg('');
    setCouponDiscount(0);
    if (!couponCode.trim()) return;
    try {
      const data = await api.post('/api/cart/coupon', { couponCode: couponCode.trim() });
      setCouponDiscount(data.discountPercent);
      setCouponMsg(`Coupon applied! ${data.discountPercent}% off`);
    } catch (e: any) {
      setCouponMsg(e.message || 'Invalid coupon');
    }
  }

  async function placeOrder() {
    setError('');
    if (needsRx && !prescriptionId) {
      setError('Please select an approved prescription — this order contains prescription medicine.');
      return;
    }
    setPlacing(true);
    try {
      const data = await api.post('/api/orders', {
        paymentMethod,
        deliveryAddress: address,
        prescriptionId: prescriptionId || undefined,
      });
      await refresh();
      navigate(`/dashboard?order=${data.orderId}`);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setPlacing(false);
    }
  }

  return (
    <div className="max-w-[1200px] mx-auto px-4 py-6">
      <div className="text-xs text-jumia-muted mb-3 flex items-center gap-1.5">
        <Link to="/" className="hover:text-clove">Home</Link>
        <span>›</span>
        <Link to="/cart" className="hover:text-clove">Cart</Link>
        <span>›</span>
        <span className="text-ink font-medium">Checkout</span>
      </div>

      <div className="grid lg:grid-cols-3 gap-4 items-start">
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded shadow-sm p-5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-ink border-b border-mist pb-2.5 mb-3">
              1. Delivery Address
            </h2>
            <textarea
              className="input"
              rows={3}
              placeholder="Estate, street, house/apartment number, town"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </div>

          {needsRx && (
            <div className="bg-white rounded shadow-sm p-5">
              <h2 className="text-xs font-bold uppercase tracking-wider text-ink border-b border-mist pb-2.5 mb-3">
                2. Prescription Verification
              </h2>
              {prescriptions.length === 0 ? (
                <p className="text-sm text-[#B91C1C]">
                  No approved prescriptions found.{' '}
                  <Link to="/prescriptions" className="underline font-semibold">Upload one</Link>{' '}
                  and wait for pharmacist approval before checking out.
                </p>
              ) : (
                <select className="input" value={prescriptionId} onChange={(e) => setPrescriptionId(e.target.value)}>
                  <option value="">Select approved prescription…</option>
                  {prescriptions.map((p) => (
                    <option key={p.id} value={p.id}>{p.file_name} — approved</option>
                  ))}
                </select>
              )}
            </div>
          )}

          <div className="bg-white rounded shadow-sm p-5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-ink border-b border-mist pb-2.5 mb-3">
              {needsRx ? '3' : '2'}. Payment Method
            </h2>
            <div className="space-y-2">
              {[
                ['mpesa', 'M-Pesa Express (STK push to your phone)'],
                ['card', 'Debit / Credit card'],
                ['cod', 'Cash on delivery'],
              ].map(([value, label]) => (
                <label
                  key={value}
                  className={`flex items-center gap-3 p-3 border rounded cursor-pointer text-sm ${
                    paymentMethod === value ? 'border-clove bg-jumia-soft/50 font-medium' : 'border-mist'
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value={value}
                    checked={paymentMethod === value}
                    onChange={() => setPaymentMethod(value)}
                    className="accent-clove"
                  />
                  {label}
                </label>
              ))}
              {paymentMethod === 'mpesa' && (
                <input
                  className="input mt-2"
                  placeholder="M-Pesa phone number (07XX XXX XXX)"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              )}
            </div>
          </div>

          <div className="bg-white rounded shadow-sm p-5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-ink border-b border-mist pb-2.5 mb-3">
              Coupon / Voucher Code
            </h2>
            <div className="flex gap-2">
              <input
                className="input flex-1"
                placeholder="Enter voucher code"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
              />
              <button onClick={applyCoupon} className="btn-secondary !py-2 text-xs uppercase tracking-wide shrink-0">
                Apply
              </button>
            </div>
            {couponMsg && (
              <p className={`text-xs font-medium mt-2 ${couponDiscount > 0 ? 'text-clove2' : 'text-[#B91C1C]'}`}>
                {couponMsg}
              </p>
            )}
            <p className="text-xs text-jumia-muted mt-2">Available codes: WELCOME10, SAVE500, PHARMA20</p>
          </div>
        </div>

        {/* Sticky Order Summary */}
        <aside className="bg-white rounded shadow-sm p-5 lg:sticky lg:top-28 space-y-2.5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-ink border-b border-mist pb-2.5 mb-3">
            Order Summary
          </h2>
          <div className="flex justify-between text-sm">
            <span className="text-ink/80">Items subtotal ({items.length})</span>
            <span className="tabular-nums font-medium">KSh {Math.round(subtotal).toLocaleString()}</span>
          </div>
          {couponDiscount > 0 && (
            <div className="flex justify-between text-sm text-clove2">
              <span>Discount ({couponDiscount}%)</span>
              <span className="tabular-nums">-KSh {Math.round(couponAmount).toLocaleString()}</span>
            </div>
          )}
          <div className="flex justify-between text-sm">
            <span className="text-ink/80">Delivery fee</span>
            <span className="tabular-nums">{deliveryFee === 0 ? 'Free' : `KSh ${deliveryFee}`}</span>
          </div>
          <div className="flex justify-between font-extrabold text-base text-ink border-t border-mist pt-3">
            <span>Total</span>
            <span className="tabular-nums">KSh {Math.round(total).toLocaleString()}</span>
          </div>

          {error && <p className="text-xs text-[#B91C1C] font-medium pt-1">{error}</p>}

          <button
            onClick={placeOrder}
            disabled={placing || !address}
            className="btn-primary w-full uppercase tracking-wide text-xs py-3 mt-2 disabled:opacity-50"
          >
            {placing ? 'Placing order…' : 'Confirm Order'}
          </button>
        </aside>
      </div>
    </div>
  );
}
