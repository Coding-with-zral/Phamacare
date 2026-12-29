import { Routes, Route, Link } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Shop from './pages/Shop';
import Cart from './pages/Cart';
import Wishlist from './pages/Wishlist';
import Dashboard from './pages/Dashboard';
import NotFound from './pages/NotFound';
import { DemoProduct, DemoCheckout, DemoOrder, DemoWorkspace, DisabledFeature } from './pages/DemoPages';
export default function App(){
  return <div className="min-h-screen flex flex-col">
    <div className="bg-amber-100 border-b border-amber-300 text-amber-950 text-sm font-semibold p-3 text-center" role="status">
      PHARMACARE PILOT • Fictional sample data • Browser-only — no sales, payments, uploads, medical advice or real accounts. Refresh resets the session.
      <div className="mt-1"><Link className="underline" to="/seller">Seller sample</Link> · <Link className="underline" to="/pharmacist">Pharmacist sample</Link> · <Link className="underline" to="/admin">Admin sample</Link></div>
    </div>
    <Navbar/>
    <main className="flex-1"><Routes>
      <Route path="/" element={<Home/>}/><Route path="/shop" element={<Shop/>}/><Route path="/product/:id" element={<DemoProduct/>}/>
      <Route path="/cart" element={<Cart/>}/><Route path="/checkout" element={<DemoCheckout/>}/><Route path="/wishlist" element={<Wishlist/>}/>
      <Route path="/dashboard" element={<Dashboard/>}/><Route path="/order/:id" element={<DemoOrder/>}/>
      <Route path="/seller" element={<DemoWorkspace kind="seller"/>}/><Route path="/pharmacist" element={<DemoWorkspace kind="pharmacist"/>}/>
      <Route path="/admin" element={<DemoWorkspace kind="admin"/>}/><Route path="/admin/inventory" element={<DemoWorkspace kind="admin"/>}/>
      <Route path="/sell" element={<DemoWorkspace kind="seller"/>}/>
      {['login','register','profile','prescriptions','interactions','blog','blog/:slug'].map(path=><Route key={path} path={'/'+path} element={<DisabledFeature title="Feature not available in the demo"/>}/>)}
      <Route path="*" element={<NotFound/>}/>
    </Routes></main>
    <Footer/>
  </div>;
}
