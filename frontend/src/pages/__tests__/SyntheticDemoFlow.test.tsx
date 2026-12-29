import { describe,it,expect,beforeEach,vi } from 'vitest';
import { render,screen,fireEvent,waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../../App';
import { AuthProvider } from '../../context/AuthContext';
import { CartProvider } from '../../context/CartContext';
import { WishlistProvider } from '../../context/WishlistContext';
import { resetDemo } from '../../demoData';
const mount=(path:string)=>render(<MemoryRouter initialEntries={[path]}><AuthProvider><CartProvider><WishlistProvider><App/></WishlistProvider></CartProvider></AuthProvider></MemoryRouter>);
beforeEach(resetDemo);
describe('full demo UI workflow',()=>{
  it('opens product, adds quantity, checks out locally and keeps order unpaid',async()=>{
    const network=vi.spyOn(globalThis,'fetch').mockRejectedValue(new Error('unexpected external request'));
    mount('/product/sample-gauze');
    fireEvent.click(await screen.findByRole('button',{name:'Add to sample cart'}));
    fireEvent.click(screen.getByRole('link',{name:'View sample cart'}));
    await screen.findByText('Sample Gauze Pack',{exact:true});
    fireEvent.click(screen.getByRole('button',{name:'Increase quantity'}));
    await waitFor(()=>expect(screen.getByRole('button',{name:/sample checkout.*324/i})).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button',{name:/sample checkout/i}));
    expect(await screen.findByText('Simulated total: KSh 324')).toBeInTheDocument();
    expect(document.querySelector('input[type=email],input[type=password],input[type=file],input[type=tel],textarea')).toBeNull();
    fireEvent.click(screen.getByRole('button',{name:'Create unpaid sample order'}));
    expect(await screen.findByText('Order DEMO-0001',{exact:true})).toBeInTheDocument();
    expect(screen.getByText('Payment: unpaid • Delivery: not initiated')).toBeInTheDocument();
    expect(network).not.toHaveBeenCalled();
    network.mockRestore();
  });
  it('displays blocked prescription item without purchase or upload controls',()=>{
    mount('/product/sample-rx');
    expect(screen.getByText(/Prescription workflow sample — locked/)).toBeInTheDocument();
    expect(screen.queryByRole('button',{name:'Add to sample cart'})).toBeNull();
    expect(document.querySelector('input[type=file]')).toBeNull();
  });
  it('blocks direct registration route and provides no personal inputs',()=>{
    mount('/register');
    expect(screen.getByText('Feature not available in the demo')).toBeInTheDocument();
    expect(document.querySelector('input[type=email],input[type=password],input[type=file],input[type=tel],textarea')).toBeNull();
  });
});
