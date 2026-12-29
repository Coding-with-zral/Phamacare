import { beforeEach,describe,it,expect,vi } from 'vitest';
import { demoApi,resetDemo } from './demoData';
beforeEach(()=>resetDemo());
describe('synthetic demo only',()=>{
  it('filters fictional products and locks Rx item',async()=>{
    const d=await demoApi.get('/api/medicines?search=gauze');
    expect(d.medicines).toHaveLength(1);
    await expect(demoApi.post('/api/cart',{medicineId:'sample-rx',quantity:1})).rejects.toThrow(/locked|Prescription/);
  });
  it('uses an in-memory sample cart and an unpaid order without personal data',async()=>{
    const fetch=vi.spyOn(globalThis,'fetch').mockRejectedValue(Error('unexpected network'));
    await demoApi.post('/api/cart',{medicineId:'sample-gauze',quantity:2});
    await expect(demoApi.post('/api/orders',{address:'not allowed'})).rejects.toThrow('No personal');
    const order=await demoApi.post('/api/orders',{});
    expect(order).toMatchObject({orderId:'DEMO-0001',status:'pending',paymentStatus:'unpaid',total:324});
    expect((await demoApi.get('/api/cart')).items).toHaveLength(0);
    expect((await demoApi.get('/api/orders/DEMO-0001')).order.items).toHaveLength(1);
    expect(fetch).not.toHaveBeenCalled();fetch.mockRestore();
  });
  it('disables live auth, prescriptions, payments and external URL paths',async()=>{
    for(const path of ['/api/auth/register','/api/prescriptions','/api/payments','/api/interactions/check','/api/pharmacy/register']) await expect(demoApi.post(path,{})).rejects.toThrow(/disabled/);
    await expect(demoApi.get('https://example.invalid')).rejects.toThrow(/local demo/i);
  });
  it('clears local fictional data on reset',async()=>{
    await demoApi.post('/api/wishlist',{medicineId:'sample-gauze'});
    resetDemo();expect((await demoApi.get('/api/wishlist')).items).toHaveLength(0);
  });
});
