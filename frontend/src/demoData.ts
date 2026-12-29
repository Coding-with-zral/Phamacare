// Entirely fictional, in-memory demo data. No browser storage, real names,
// credentials, prescriptions, medical guidance, payments or network requests.
export const categories = [
  { id: 'cat_firstaid', name: 'First Aid (Sample)' },
  { id: 'cat_personal', name: 'Personal Care (Sample)' },
  { id: 'cat_skin', name: 'Skin Care (Sample)' },
  { id: 'cat_baby', name: 'Family Care (Sample)' },
  { id: 'cat_rx_demo', name: 'Prescription Workflow (Locked)' },
];
export const pharmacies = [
  { id: 'sample-pharmacy-a', name: 'Demo Pharmacy A', location: 'Fictional branch', verified: 0, medicine_count: 5 },
  { id: 'sample-pharmacy-b', name: 'Demo Pharmacy B', location: 'Fictional branch', verified: 0, medicine_count: 4 },
];
const stock = [
  ['sample-gauze', 'Sample Gauze Pack', 'cat_firstaid', 180, 10, 24, 0, 'a'],
  ['sample-bandage', 'Sample Bandage Roll', 'cat_firstaid', 140, 0, 18, 0, 'a'],
  ['sample-kit', 'Sample First Aid Kit', 'cat_firstaid', 850, 12, 6, 0, 'b'],
  ['sample-care', 'Sample Personal Care Kit', 'cat_personal', 420, 10, 12, 0, 'a'],
  ['sample-soap', 'Sample Care Soap', 'cat_personal', 150, 0, 40, 0, 'b'],
  ['sample-cream', 'Sample Skin Care Pack', 'cat_skin', 390, 8, 20, 0, 'a'],
  ['sample-family', 'Sample Family Care Pack', 'cat_baby', 650, 15, 10, 0, 'b'],
  ['sample-cotton', 'Sample Cotton Pack', 'cat_baby', 200, 0, 16, 0, 'a'],
  ['sample-rx', 'Fictional Rx Review Item', 'cat_rx_demo', 500, 0, 8, 1, 'b'],
] as const;
export const medicines = stock.map(([id, brand_name, category_id, price, discount_percent, stock_quantity, requires_prescription, seller]) => ({
  id, brand_name, category_id, price, discount_percent, stock_quantity, requires_prescription,
  pharmacy_id: 'sample-pharmacy-' + seller, pharmacy_name: 'Demo Pharmacy ' + seller.toUpperCase(),
  generic_name: 'Fictional demo item', strength: '', dosage_form: 'Sample pack', description: 'Fictional catalog entry for exploring inventory and order workflows. Not a medicine offer or medical recommendation.',
  image_url: '/images/' + (category_id === 'cat_firstaid' || category_id === 'cat_baby' || category_id === 'cat_skin' ? 'product_baby_firstaid.jpg' : 'product_vitamins.jpg'),
  is_featured: 1, rating: 0,
}));
export type Medicine = typeof medicines[number];
export type SampleOrder = { id: string; status: 'pending'; payment_status:'unpaid'; created_at:string; total:number; items: {medicine:Medicine; quantity:number}[] };
let cart = new Map<string, number>();
let wishlist = new Set<string>();
let orders: SampleOrder[] = [];
let sequence = 1;
export function resetDemo() { cart = new Map(); wishlist = new Set(); orders = []; sequence = 1; }
function find(id: string) {
  const m = medicines.find(m => m.id === id);
  if (!m) throw Error('Sample item not found');
  return m;
}
export const demoApi = {
  async get(path: string): Promise<any> {
    if (!path.startsWith('/api/') || path.startsWith('//')) throw Error('Local demo path required');
    const url = new URL(path, 'https://demo.invalid');
    const p = url.pathname;
    const q = url.searchParams;
    if (p === '/api/categories') return { categories };
    if (p === '/api/pharmacies') return { pharmacies };
    if (p === '/api/medicines') return { medicines: medicines.filter(m =>
      (!q.get('category') || m.category_id === q.get('category')) &&
      (!q.get('pharmacy') || m.pharmacy_id === q.get('pharmacy')) &&
      (!q.get('search') || m.brand_name.toLowerCase().includes(q.get('search')!.toLowerCase())) &&
      (!q.get('featured') || m.is_featured === 1)
    ) };
    if (p.startsWith('/api/medicines/')) {
      const m = find(p.split('/').pop()!);
      return { medicine: m, similar: medicines.filter(x => x.id !== m.id && x.category_id === m.category_id) };
    }
    if (p === '/api/cart') return { items: [...cart].map(([id, quantity]) => ({ ...find(id), cart_item_id: id, quantity })) };
    if (p === '/api/wishlist') return { items: [...wishlist].map(find) };
    if (p === '/api/orders/mine') return { orders };
    if (p.startsWith('/api/orders/')) {
      const order = orders.find(o => o.id === p.split('/').pop());
      if (!order) throw Error('Sample order not found');
      return { order, items: order.items };
    }
    throw Error('This feature is disabled in the synthetic demo');
  },
  async post(path: string, body?: any): Promise<any> {
    if (path === '/api/cart') {
      const m = find(body?.medicineId);
      if (m.requires_prescription) throw Error('Prescription sample cannot be added or ordered');
      if (!Number.isInteger(body?.quantity) || Math.abs(body.quantity) > 25) throw Error('Invalid sample quantity');
      const count = Math.max(0, Math.min(m.stock_quantity, (cart.get(m.id)||0) + body.quantity));
      if (count) cart.set(m.id, count); else cart.delete(m.id);
      return { success: true };
    }
    if (path === '/api/wishlist') { const m = find(body?.medicineId); wishlist.add(m.id); return { success: true }; }
    if (path === '/api/orders') {
      if (body !== undefined && (typeof body !== 'object' || body === null || Object.keys(body).length)) throw Error('No personal or payment data accepted');
      if (!cart.size) throw Error('Sample cart is empty');
      const items = [...cart].map(([id, quantity]) => ({ medicine: find(id), quantity }));
      if (items.some(i => i.medicine.requires_prescription)) throw Error('Prescription sample is locked');
      const total = items.reduce((sum,i) => sum + i.quantity * i.medicine.price * (1-i.medicine.discount_percent/100),0);
      const order: SampleOrder = { id: 'DEMO-' + String(sequence++).padStart(4,'0'), status:'pending', payment_status:'unpaid', created_at:'2026-01-01T10:00:00Z', total, items };
      orders = [order,...orders]; cart.clear();
      return { orderId:order.id,total,status:'pending',paymentStatus:'unpaid' };
    }
    throw Error('This action is disabled in the synthetic demo');
  },
  async put(_path: string, _body?: any): Promise<any> { throw Error('This action is disabled in the synthetic demo'); },
  async del(path: string): Promise<any> {
    if (path.startsWith('/api/cart/')) { cart.delete(path.split('/').pop()!); return {success:true}; }
    if (path.startsWith('/api/wishlist/')) { wishlist.delete(path.split('/').pop()!); return {success:true}; }
    throw Error('This action is disabled in the synthetic demo');
  },
};
