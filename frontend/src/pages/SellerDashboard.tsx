import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { getMedicineImage } from '../utils/productImage';

type SellerTab = 'medicines' | 'orders' | 'profile';

const EMPTY_FORM = {
  brandName: '',
  genericName: '',
  categoryId: '',
  strength: '',
  dosageForm: 'Tablet',
  manufacturer: '',
  price: '',
  discountPercent: '0',
  stockQuantity: '50',
  description: '',
  uses: '',
  dosageInstructions: '',
  requiresPrescription: false,
  imageUrl: '',
};

export default function SellerDashboard() {
  const [tab, setTab] = useState<SellerTab>('medicines');
  const [pharmacy, setPharmacy] = useState<any>(null);
  const [stats, setStats] = useState({ listedCount: 0, totalStock: 0, orderCount: 0, totalSales: 0 });
  const [categories, setCategories] = useState<any[]>([]);
  const [medicines, setMedicines] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Add / Edit modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Store profile form
  const [profileForm, setProfileForm] = useState({ name: '', phone: '', location: '', description: '' });
  const [savingProfile, setSavingProfile] = useState(false);

  async function loadAll() {
    setLoading(true);
    try {
      const [meData, medData, orderData, catData] = await Promise.all([
        api.get('/api/pharmacy/me'),
        api.get('/api/pharmacy/medicines'),
        api.get('/api/pharmacy/orders'),
        api.get('/api/categories'),
      ]);
      setPharmacy(meData.pharmacy);
      setStats(meData.stats);
      setProfileForm({
        name: meData.pharmacy.name || '',
        phone: meData.pharmacy.phone || '',
        location: meData.pharmacy.location || '',
        description: meData.pharmacy.description || '',
      });
      setMedicines(medData.medicines || []);
      setOrders(orderData.orders || []);
      setCategories(catData.categories || []);
    } catch (e: any) {
      setErrorMsg(e.message || 'Could not load pharmacy seller dashboard.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  function openAddModal() {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      categoryId: categories[0]?.id || '',
      manufacturer: pharmacy?.name || '',
    });
    setErrorMsg('');
    setModalOpen(true);
  }

  function openEditModal(med: any) {
    setEditingId(med.id);
    setForm({
      brandName: med.brand_name || '',
      genericName: med.generic_name || '',
      categoryId: med.category_id || '',
      strength: med.strength || '',
      dosageForm: med.dosage_form || 'Tablet',
      manufacturer: med.manufacturer || '',
      price: String(med.price ?? ''),
      discountPercent: String(med.discount_percent ?? 0),
      stockQuantity: String(med.stock_quantity ?? 0),
      description: med.description || '',
      uses: med.uses || '',
      dosageInstructions: med.dosage_instructions || '',
      requiresPrescription: Boolean(med.requires_prescription),
      imageUrl: med.image_url || '',
    });
    setErrorMsg('');
    setModalOpen(true);
  }

  async function handleSaveMedicine(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setErrorMsg('');
    setStatusMsg('');
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        discountPercent: Number(form.discountPercent || 0),
        stockQuantity: Number(form.stockQuantity || 0),
      };
      if (editingId) {
        await api.put(`/api/pharmacy/medicines/${editingId}`, payload);
        setStatusMsg('Medicine listing updated.');
      } else {
        await api.post('/api/pharmacy/medicines', payload);
        setStatusMsg('New medicine published to the marketplace.');
      }
      setModalOpen(false);
      await loadAll();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to save medicine');
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteMedicine(id: string) {
    setErrorMsg('');
    setStatusMsg('');
    try {
      await api.del(`/api/pharmacy/medicines/${id}`);
      setConfirmDeleteId(null);
      setStatusMsg('Medicine listing removed.');
      await loadAll();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to delete medicine');
      setConfirmDeleteId(null);
    }
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    setErrorMsg('');
    setStatusMsg('');
    try {
      await api.put('/api/pharmacy/me', profileForm);
      setStatusMsg('Store profile updated.');
      await loadAll();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to update store profile');
    } finally {
      setSavingProfile(false);
    }
  }

  if (loading && !pharmacy) {
    return (
      <div className="max-w-[1200px] mx-auto px-4 py-8">
        <div className="bg-white rounded shadow-sm p-8 text-sm text-jumia-muted">Loading Seller Center…</div>
      </div>
    );
  }

  if (!pharmacy) {
    return (
      <div className="max-w-[1200px] mx-auto px-4 py-12">
        <div className="bg-white rounded shadow-sm p-8 text-center">
          <h1 className="text-xl font-bold text-ink mb-2">No Pharmacy Store Linked</h1>
          <p className="text-sm text-jumia-muted mb-5">
            Register your licensed pharmacy to start listing and selling medicines on PharmaCare.
          </p>
          <Link to="/sell" className="btn-primary text-xs uppercase tracking-wide">
            Register Your Pharmacy
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1200px] mx-auto px-4 py-6 space-y-4">
      {/* Header banner */}
      <div className="bg-white rounded shadow-sm p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-clove mb-0.5">
            Seller Center · Verified Pharmacy
          </p>
          <h1 className="text-2xl font-extrabold text-ink">{pharmacy.name}</h1>
          <p className="text-xs text-jumia-muted mt-0.5">
            License: {pharmacy.license_number}
            {pharmacy.location ? ` · ${pharmacy.location}` : ''}
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Link
            to={`/shop?pharmacy=${pharmacy.id}`}
            className="btn-secondary !py-2 text-xs uppercase tracking-wide whitespace-nowrap"
          >
            View Storefront
          </Link>
          <button
            onClick={openAddModal}
            className="btn-primary !py-2 text-xs uppercase tracking-wide whitespace-nowrap"
          >
            + Add Medicine
          </button>
        </div>
      </div>

      {/* Feedback banners */}
      {statusMsg && (
        <div className="bg-[#EDF7EE] border border-clove2/25 text-clove2 rounded px-4 py-2.5 text-sm font-medium">
          {statusMsg}
        </div>
      )}
      {errorMsg && (
        <div className="bg-[#FEF2F2] border border-[#B91C1C]/20 text-[#B91C1C] rounded px-4 py-2.5 text-sm font-medium">
          {errorMsg}
        </div>
      )}

      {/* KPI Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Listed Medicines', value: stats.listedCount.toLocaleString() },
          { label: 'Units in Stock', value: stats.totalStock.toLocaleString() },
          { label: 'Customer Orders', value: stats.orderCount.toLocaleString() },
          { label: 'Gross Sales', value: `KSh ${Math.round(stats.totalSales).toLocaleString()}` },
        ].map((kpi) => (
          <div key={kpi.label} className="bg-white rounded shadow-sm p-4">
            <p className="text-xs text-jumia-muted font-medium">{kpi.label}</p>
            <p className="text-2xl font-extrabold text-ink mt-1 tabular-nums">{kpi.value}</p>
          </div>
        ))}
      </div>

      {/* Tabbed Seller Workspace */}
      <div className="bg-white rounded shadow-sm overflow-hidden">
        <div className="flex border-b border-mist px-2">
          {[
            ['medicines', `My Medicines (${medicines.length})`],
            ['orders', `Customer Orders (${orders.length})`],
            ['profile', 'Store Profile'],
          ].map(([key, label]) => (
            <button
              key={key}
              onClick={() => setTab(key as SellerTab)}
              className={`px-4 py-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
                tab === key
                  ? 'border-clove text-clove'
                  : 'border-transparent text-jumia-muted hover:text-ink'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Medicines Tab */}
        {tab === 'medicines' && (
          <div className="p-4">
            {medicines.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-base font-bold text-ink mb-1">No medicines listed yet</p>
                <p className="text-xs text-jumia-muted mb-5">
                  Add your first product to make it live for shoppers across Kenya.
                </p>
                <button onClick={openAddModal} className="btn-primary text-xs uppercase tracking-wide">
                  + Add Your First Medicine
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead>
                    <tr className="border-b border-mist text-xs uppercase tracking-wider text-jumia-muted">
                      <th className="py-2.5 pr-3">Product</th>
                      <th className="py-2.5 px-3">Category</th>
                      <th className="py-2.5 px-3">Type</th>
                      <th className="py-2.5 px-3 text-right">Price</th>
                      <th className="py-2.5 px-3 text-right">Stock</th>
                      <th className="py-2.5 pl-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-mist">
                    {medicines.map((m) => (
                      <tr key={m.id} className="hover:bg-parchment/40">
                        <td className="py-3 pr-3">
                          <div className="flex items-center gap-3 min-w-[200px]">
                            <img
                              src={getMedicineImage(m)}
                              alt={m.brand_name}
                              referrerPolicy="no-referrer"
                              className="w-10 h-10 rounded object-contain border border-mist bg-white p-0.5 shrink-0"
                            />
                            <div className="min-w-0">
                              <Link to={`/product/${m.id}`} className="font-semibold text-ink hover:text-clove truncate block">
                                {m.brand_name} {m.strength || ''}
                              </Link>
                              <p className="text-xs text-jumia-muted truncate">
                                {m.generic_name || m.dosage_form || 'Medicine'}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-3 text-xs text-ink/80">{m.category_name || m.category_id}</td>
                        <td className="py-3 px-3 text-xs font-medium">
                          {m.requires_prescription ? (
                            <span className="text-[#B91C1C]">Rx</span>
                          ) : (
                            <span className="text-clove2">OTC</span>
                          )}
                        </td>
                        <td className="py-3 px-3 text-right tabular-nums whitespace-nowrap">
                          <span className="font-bold text-ink">
                            KSh {Math.round(m.price * (1 - (m.discount_percent || 0) / 100)).toLocaleString()}
                          </span>
                          {m.discount_percent > 0 && (
                            <span className="block text-[11px] text-clove">-{m.discount_percent}%</span>
                          )}
                        </td>
                        <td className="py-3 px-3 text-right tabular-nums font-semibold">
                          <span className={m.stock_quantity < 10 ? 'text-[#B91C1C]' : 'text-ink'}>
                            {m.stock_quantity}
                          </span>
                        </td>
                        <td className="py-3 pl-3 text-right whitespace-nowrap">
                          {confirmDeleteId === m.id ? (
                            <div className="inline-flex items-center gap-2 text-xs">
                              <button
                                onClick={() => handleDeleteMedicine(m.id)}
                                className="font-bold text-[#B91C1C] hover:underline"
                              >
                                Confirm
                              </button>
                              <button
                                onClick={() => setConfirmDeleteId(null)}
                                className="text-jumia-muted hover:text-ink"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-3 text-xs font-semibold">
                              <button onClick={() => openEditModal(m)} className="text-clove hover:underline">
                                Edit
                              </button>
                              <button
                                onClick={() => setConfirmDeleteId(m.id)}
                                className="text-jumia-muted hover:text-[#B91C1C]"
                              >
                                Delete
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Orders Tab */}
        {tab === 'orders' && (
          <div className="p-4">
            {orders.length === 0 ? (
              <p className="text-sm text-jumia-muted py-10 text-center">
                No customer orders for your listings yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead>
                    <tr className="border-b border-mist text-xs uppercase tracking-wider text-jumia-muted">
                      <th className="py-2.5 pr-3">Order</th>
                      <th className="py-2.5 px-3">Customer</th>
                      <th className="py-2.5 px-3">Item</th>
                      <th className="py-2.5 px-3 text-right">Qty</th>
                      <th className="py-2.5 px-3 text-right">Line Total</th>
                      <th className="py-2.5 pl-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-mist">
                    {orders.map((o, idx) => (
                      <tr key={`${o.order_id}-${idx}`}>
                        <td className="py-3 pr-3 font-mono text-xs text-ink">
                          #{String(o.order_id).slice(-8).toUpperCase()}
                        </td>
                        <td className="py-3 px-3 text-xs">
                          <p className="font-semibold text-ink">{o.customer_name}</p>
                          <p className="text-jumia-muted truncate max-w-[200px]">{o.delivery_address}</p>
                        </td>
                        <td className="py-3 px-3 text-xs font-medium text-ink">
                          {o.brand_name} {o.strength || ''}
                        </td>
                        <td className="py-3 px-3 text-right tabular-nums text-xs">{o.quantity}</td>
                        <td className="py-3 px-3 text-right tabular-nums font-bold text-xs">
                          KSh {Math.round(o.quantity * o.unit_price).toLocaleString()}
                        </td>
                        <td className="py-3 pl-3 text-xs capitalize text-ink/80">{String(o.status).replace(/_/g, ' ')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Store Profile Tab */}
        {tab === 'profile' && (
          <form onSubmit={handleSaveProfile} className="p-5 max-w-xl space-y-4">
            <div>
              <label className="block text-xs font-semibold text-ink mb-1">Pharmacy Name</label>
              <input
                className="input"
                value={profileForm.name}
                onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink mb-1">PPB License Number (read-only)</label>
              <input className="input bg-parchment text-jumia-muted" value={pharmacy.license_number} disabled />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">Phone</label>
                <input
                  className="input"
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">Town / Location</label>
                <input
                  className="input"
                  value={profileForm.location}
                  onChange={(e) => setProfileForm({ ...profileForm, location: e.target.value })}
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink mb-1">Store Description</label>
              <textarea
                className="input"
                rows={3}
                value={profileForm.description}
                onChange={(e) => setProfileForm({ ...profileForm, description: e.target.value })}
              />
            </div>
            <button type="submit" disabled={savingProfile} className="btn-primary text-xs uppercase tracking-wide">
              {savingProfile ? 'Saving…' : 'Save Store Profile'}
            </button>
          </form>
        )}
      </div>

      {/* Add / Edit Medicine Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between border-b border-mist pb-3 mb-4">
              <h2 className="text-lg font-bold text-ink">
                {editingId ? 'Edit Medicine Listing' : 'Add New Medicine'}
              </h2>
              <button
                onClick={() => setModalOpen(false)}
                className="text-xl text-jumia-muted hover:text-ink px-2"
                aria-label="Close modal"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSaveMedicine} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">Brand Name *</label>
                  <input
                    className="input"
                    value={form.brandName}
                    onChange={(e) => setForm({ ...form, brandName: e.target.value })}
                    placeholder="e.g. Panadol Extra"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">Generic Name</label>
                  <input
                    className="input"
                    value={form.genericName}
                    onChange={(e) => setForm({ ...form, genericName: e.target.value })}
                    placeholder="e.g. Paracetamol"
                    disabled={Boolean(editingId)}
                  />
                </div>
              </div>

              {!editingId && (
                <div className="grid sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-ink mb-1">Category *</label>
                    <select
                      className="input"
                      value={form.categoryId}
                      onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                      required
                    >
                      <option value="">Select…</option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-ink mb-1">Strength</label>
                    <input
                      className="input"
                      value={form.strength}
                      onChange={(e) => setForm({ ...form, strength: e.target.value })}
                      placeholder="e.g. 500mg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-ink mb-1">Dosage Form</label>
                    <input
                      className="input"
                      value={form.dosageForm}
                      onChange={(e) => setForm({ ...form, dosageForm: e.target.value })}
                      placeholder="Tablet, Syrup..."
                    />
                  </div>
                </div>
              )}

              <div className="grid sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">Price (KSh) *</label>
                  <input
                    className="input tabular-nums"
                    type="number"
                    min={1}
                    step="1"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">Discount (%)</label>
                  <input
                    className="input tabular-nums"
                    type="number"
                    min={0}
                    max={90}
                    value={form.discountPercent}
                    onChange={(e) => setForm({ ...form, discountPercent: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">Stock Quantity *</label>
                  <input
                    className="input tabular-nums"
                    type="number"
                    min={0}
                    value={form.stockQuantity}
                    onChange={(e) => setForm({ ...form, stockQuantity: e.target.value })}
                    required
                  />
                </div>
              </div>

              {!editingId && (
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">Image URL (optional)</label>
                  <input
                    className="input"
                    placeholder="https://... (leave blank for default studio pharmacy photo)"
                    value={form.imageUrl}
                    onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">Description</label>
                <textarea
                  className="input"
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Key uses and pack info"
                />
              </div>

              <label className="flex items-center gap-2 text-sm text-ink cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.requiresPrescription}
                  onChange={(e) => setForm({ ...form, requiresPrescription: e.target.checked })}
                  className="accent-clove"
                />
                Requires valid prescription
              </label>

              <div className="flex justify-end gap-2 pt-2 border-t border-mist">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="btn-secondary !py-2 text-xs uppercase tracking-wide"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-primary !py-2 text-xs uppercase tracking-wide disabled:opacity-50"
                >
                  {saving ? 'Saving…' : editingId ? 'Save Changes' : 'Publish Listing'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
