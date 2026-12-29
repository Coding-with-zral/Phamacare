import { Link } from 'react-router-dom';
export default function Footer(){return <footer className="bg-jumia-dark text-white p-6">
  <div className="max-w-[1200px] mx-auto grid sm:grid-cols-3 gap-5">
    <section><h2 className="font-bold text-lg">PharmaCare Pilot</h2><p className="text-xs mt-2">Hauzral Technologies • Fictional sample-data demonstration. Not an operating pharmacy or medical service.</p></section>
    <section><h2 className="font-bold">Sample workflows</h2><ul className="text-xs mt-2 space-y-1"><li><Link to="/shop">Sample inventory</Link></li><li><Link to="/dashboard">Local simulated orders</Link></li><li><Link to="/seller">Seller dashboard</Link></li></ul></section>
    <section><h2 className="font-bold">No live services</h2><p className="text-xs mt-2">No signups, medical advice, patient uploads, provider integrations, payment or dispatch. No personal information required.</p></section>
  </div><p className="text-center text-xs mt-5">© {new Date().getFullYear()} PharmaCare Kenya — synthetic pilot</p>
</footer>}
