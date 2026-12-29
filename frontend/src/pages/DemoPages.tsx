import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';
import { useCart } from '../context/CartContext';
import { medicines, pharmacies, type SampleOrder, type Medicine } from '../demoData';
import MedicineCard from '../components/MedicineCard';

const money = (n:number) => 'KSh ' + Math.round(n).toLocaleString();
export function DisabledFeature({ title }: {title:string}) {
  return <main className="max-w-4xl mx-auto px-4 py-10"><div className="card p-8">
    <p className="font-bold uppercase text-xs text-clove">Synthetic pilot</p><h1 className="text-2xl font-bold mt-2">{title}</h1>
    <p className="mt-4">This feature is disabled. There are no real accounts, prescriptions, medical consultations, uploads, payments or external services in this preview.</p>
    <Link className="btn-primary inline-block mt-5" to="/shop">Browse fictional catalog</Link>
  </div></main>;
}
export function DemoProduct() {
  const {id}=useParams(); const m=medicines.find(x=>x.id===id);
  const {addItem}=useCart(); const [added,setAdded]=useState(false);
  const [qty,setQty]=useState(1);
  if (!m) return <DisabledFeature title="Sample item not found"/>;
  return <main className="max-w-[1200px] mx-auto px-4 py-6 space-y-4">
    <div className="text-sm"><Link to="/shop">All sample items</Link> › {m.brand_name}</div>
    <div className="bg-white grid md:grid-cols-2 gap-6 rounded p-5 shadow-sm">
      <img className="w-full aspect-square max-h-80 object-contain" src={m.image_url} alt="Illustrative stock image, not actual product"/>
      <div className="space-y-3"><p className="text-clove text-xs uppercase font-bold">Fictional catalog • not for sale</p><h1 className="text-3xl font-bold">{m.brand_name}</h1>
        <p>{m.description}</p><p>Sample seller: {m.pharmacy_name}</p><p>Simulated stock: {m.stock_quantity}</p>
        <p className="text-2xl font-bold">{money(m.price*(1-m.discount_percent/100))} <small className="text-xs text-jumia-muted">simulated price</small></p>
        {m.requires_prescription ? <p className="text-red-700 font-semibold">Prescription workflow sample — locked. Uploads and purchase are disabled.</p> :
          <div className="flex items-center gap-3"><label>Sample quantity <select aria-label="Sample quantity" className="input" value={qty} onChange={e=>setQty(Number(e.target.value))}>{Array.from({length:Math.min(10,m.stock_quantity)},(_,i)=>i+1).map(i=><option key={i}>{i}</option>)}</select></label>
          <button className="btn-primary" onClick={async()=>{await addItem(m.id,qty);setAdded(true)}}>{added?'Added to sample cart':'Add to sample cart'}</button></div>}
        <Link className="btn-secondary inline-block" to="/cart">View sample cart</Link>
        <p className="text-xs text-jumia-muted">No clinical advice, dosage information, customer reviews or medicines are provided.</p>
      </div>
    </div>
    <h2 className="font-bold text-lg">Related fictional items</h2><div className="grid grid-cols-2 sm:grid-cols-4 gap-3">{medicines.filter(x=>x.id!==id&&x.category_id===m.category_id).map(x=><MedicineCard key={x.id} medicine={x}/>)}</div>
  </main>;
}
export function DemoCheckout() {
  const {items,subtotal,refresh}=useCart(); const navigate=useNavigate(); const [error,setError]=useState('');
  return <main className="max-w-3xl mx-auto px-4 py-8"><div className="card p-6 space-y-4">
    <p className="text-clove uppercase font-bold text-xs">Sample checkout • browser only</p>
    <h1 className="text-2xl font-bold">Review your simulated order</h1>
    <p>No name, email, phone, address, prescription or payment information is requested. Nothing is transmitted. This order is a fictional, unpaid sample; no goods will be delivered.</p>
    {items.map(i=><div key={i.id} className="flex justify-between border-b border-mist py-2"><span>{i.brand_name} × {i.quantity}</span><span>{money(i.price*i.quantity*(1-i.discount_percent/100))}</span></div>)}
    <p className="text-xl font-bold">Simulated total: {money(subtotal)}</p>
    {error&&<p role="alert">{error}</p>}
    <button className="btn-primary" disabled={!items.length} onClick={async()=>{try {const d=await api.post('/api/orders',{});await refresh();navigate('/order/'+d.orderId)}catch(e){setError(String(e))}}}>Create unpaid sample order</button>
    <Link className="btn-secondary inline-block" to="/cart">Back to sample cart</Link>
  </div></main>;
}
export function DemoOrder() {
  const {id}=useParams();const [order,setOrder]=useState<SampleOrder|null>(null);
  useEffect(()=>{api.get('/api/orders/'+id).then(d=>setOrder(d.order)).catch(()=>{})},[id]);
  if(!order)return <DisabledFeature title="Sample order unavailable or cleared on refresh"/>;
  return <main className="max-w-3xl mx-auto px-4 py-8"><div className="card p-6 space-y-4">
    <p className="font-bold text-clove text-sm">Sample only — unpaid, pending, no dispatch</p>
    <h1 className="text-2xl font-bold">Order {order.id}</h1>
    {order.items.map(i=><div className="flex justify-between border-b border-mist py-3" key={i.medicine.id}><span>{i.medicine.brand_name} × {i.quantity}</span><span>{money(i.medicine.price*i.quantity*(1-i.medicine.discount_percent/100))}</span></div>)}
    <p className="font-bold">Simulated total: {money(order.total)}</p><p>Payment: unpaid • Delivery: not initiated</p>
    <Link className="btn-primary inline-block" to="/dashboard">View local demo orders</Link>
  </div></main>;
}
export function DemoWorkspace({kind}:{kind:'seller'|'pharmacist'|'admin'}) {
  const [stock,setStock]=useState<Record<string,number>>({});
  const list=kind==='seller'?medicines.filter(m=>m.pharmacy_id===pharmacies[0].id):medicines;
  return <main className="max-w-[1200px] mx-auto px-4 py-8 space-y-4">
    <div className="card p-6"><p className="text-clove text-xs font-bold uppercase">Public synthetic workspace • no account required</p><h1 className="font-bold text-2xl capitalize">{kind} sample dashboard</h1><p>All records fictional. No clinical decisions, license verification, patient data or fulfillment actions are available.</p></div>
    <div className="flex flex-wrap gap-2">{['seller','pharmacist','admin'].map(route=><Link key={route} className="btn-secondary" to={'/'+route}>{route} sample</Link>)}</div>
    {kind==='pharmacist'?<div className="card p-6"><h2 className="font-bold">Fictional queue</h2><p>RX-DEMO-001 • awaiting manual medicine-specific review</p><p>RX-DEMO-002 • example of a blocked request</p><p className="text-red-700 mt-3">No upload, approval, medical advice or prescription processing is enabled.</p></div>:
    <div className="card p-5"><h2 className="font-bold">Sample Inventory</h2><p className="text-xs text-jumia-muted">Adjust fictional stock in this view only; not a real inventory feed.</p><div className="overflow-x-auto"><table className="w-full text-sm mt-3"><thead><tr className="border-b"><th className="text-left">Fictional item</th><th>Stock sample</th><th>Demo action</th></tr></thead><tbody>{list.map(m=><tr className="border-b" key={m.id}><td className="py-3">{m.brand_name}</td><td className="text-center">{stock[m.id]??m.stock_quantity}</td><td className="text-center"><button className="btn-secondary !py-1" onClick={()=>setStock({...stock,[m.id]:(stock[m.id]??m.stock_quantity)+1})}>+ sample unit</button></td></tr>)}</tbody></table></div></div>}
  </main>;
}
