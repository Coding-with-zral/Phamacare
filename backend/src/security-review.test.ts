import { beforeEach, afterEach, describe, expect, it } from 'vitest';
import { DatabaseSync } from 'node:sqlite';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import app from './index';
import { signJwt } from './auth';

const dir = fileURLToPath(new URL('../migrations/', import.meta.url));
let db: DatabaseSync;
const secret = 'synthetic-test-only-do-not-deploy';
function prepared(sql: string) {
  const query = db.prepare(sql);
  function bound(params: any[]): any {
    return {
      bind: (...newParams: any[]) => bound(newParams),
      all: async () => ({ results: query.all(...params) }),
      first: async () => query.get(...params) || null,
      run: async () => { query.run(...params); return { success: true }; },
    };
  }
  return bound([]);
}
const bindings = {
  DB: { prepare: prepared }, JWT_SECRET: secret, ENVIRONMENT: 'test', CORS_ORIGIN: '',
  PRESCRIPTIONS: { put: async () => undefined },
};
async function request(path: string, user = '', role = 'customer', method = 'GET', body?: unknown) {
  const headers: Record<string,string> = { 'Content-Type': 'application/json' };
  if (user) headers.Authorization = 'Bearer ' + await signJwt({ sub: user, role, email: user + '@example.invalid', exp: Math.floor(Date.now()/1000)+300 }, secret);
  return app.request(path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) }, bindings as any);
}
beforeEach(() => {
  db = new DatabaseSync(':memory:');
  db.exec('PRAGMA foreign_keys=ON');
  for (const name of readdirSync(dir).filter(x => x.endsWith('.sql')).sort()) db.exec(readFileSync(dir+name, 'utf8'));
  for (const [id, role] of [['c1','customer'],['c2','customer'],['s1','pharmacy'],['s2','pharmacy'],['s3','pharmacy'],['a1','admin']]) {
    db.prepare("INSERT INTO users(id,email,full_name,password_hash,password_salt,role) VALUES(?,?,?,?,?,?)").run(id,id+'@example.invalid',id,'hash','salt',role);
  }
  db.exec("INSERT INTO pharmacies(id,owner_user_id,name,license_number,verified,verification_reviewed_at) VALUES ('p1','s1','One','TEST-1',1,'2026-01-01'),('p2','s2','Two','TEST-2',1,'2026-01-01'),('p3','s3','Legacy','TEST-3',1,NULL)");
  db.exec("UPDATE medicines SET pharmacy_id='p1' WHERE id='med_atenolol'; UPDATE medicines SET pharmacy_id='p2' WHERE id='med_azithro'; UPDATE medicines SET pharmacy_id='p3' WHERE id='med_cipro'");
  db.exec("INSERT INTO prescriptions(id,user_id,file_key,file_name,status) VALUES ('rx1','c1','synthetic','test.pdf','approved'),('rx2','c2','synthetic2','test.pdf','approved'),('rx3','c1','synthetic3','test.pdf','pending')");
  db.exec("INSERT INTO orders(id,user_id,payment_method,subtotal,total,delivery_address,prescription_id) VALUES ('o1','c1','mpesa',200,400,'synthetic private address','rx1')");
  db.exec("INSERT INTO order_items(id,order_id,medicine_id,quantity,unit_price) VALUES ('i1','o1','med_atenolol',1,100),('i2','o1','med_azithro',1,100)");
});
afterEach(() => db.close());
describe('security release: synthetic database', () => {
  it('applies every migration in order and preserves seeded medicine IDs', () => {
    expect(db.prepare("SELECT COUNT(*) n FROM medicines WHERE id='med_atenolol'").get()?.n).toBe(1);
  });
  it('public registration creates an unverified pharmacy and hides the storefront', async () => {
    const response = await request('/api/pharmacy/register','','customer','POST',{pharmacyName:'New Synthetic Pharmacy',licenseNumber:'abc',fullName:'Synthetic Owner',email:'new@example.invalid',password:'synthetic-password'});
    expect(response.status).toBe(201);
    const data: any = await response.json();
    expect(data.pharmacy.verified).toBe(0);
    expect((await (await request('/api/pharmacies')).json() as any).pharmacies.some((p: any)=>p.name==='New Synthetic Pharmacy')).toBe(false);
  });
  it('requires a recorded manual review for legacy flags and for seller listing', async () => {
    expect((await request('/api/medicines/med_cipro')).status).toBe(404);
    expect((await request('/api/pharmacy/medicines', 's3','pharmacy','POST',{})).status).toBe(403);
    expect((await request('/api/admin/pharmacies/p3/verification','s3','pharmacy','PUT',{verified:true,reviewNote:'Synthetic verification'})).status).toBe(403);
    expect((await request('/api/admin/pharmacies/p3/verification','a1','admin','PUT',{verified:true,reviewNote:'Synthetic verification only'})).status).toBe(200);
    expect((await request('/api/medicines/med_cipro')).status).toBe(200);
  });
  it('scopes order detail and seller list, excludes other vendors and customer private fields', async () => {
    const response = await request('/api/orders/o1','s1','pharmacy');
    expect(response.status).toBe(200);
    const data: any = await response.json();
    expect(data.items.map((item:any)=>item.id)).toEqual(['i1']);
    expect(data.order).not.toHaveProperty('delivery_address');
    expect(data.order).not.toHaveProperty('prescription_id');
    expect(data.order).not.toHaveProperty('user_id');
    const orders: any = await (await request('/api/pharmacy/orders','s1','pharmacy')).json();
    expect(orders.orders).toHaveLength(1);
    expect(orders.orders[0]).not.toHaveProperty('customer_name');
    expect(orders.orders[0]).not.toHaveProperty('delivery_address');
    expect((await request('/api/orders/o1','s3','pharmacy')).status).toBe(403);
    expect((await request('/api/orders/o1','c2')).status).toBe(403);
    expect((await (await request('/api/orders/o1','c1')).json() as any).items).toHaveLength(2);
  });
  it('enforces prescription ownership and approval and fails closed without medication-specific approval', async () => {
    db.exec("INSERT INTO cart_items(id,user_id,medicine_id,quantity) VALUES ('cart1','c1','med_atenolol',1)");
    const body = { paymentMethod:'mpesa',deliveryAddress:'synthetic address',prescriptionId:'rx2' };
    expect((await request('/api/orders','c1','customer','POST',body)).status).toBe(403);
    expect((await request('/api/orders','c1','customer','POST',{...body,prescriptionId:'rx3'})).status).toBe(403);
    expect((await request('/api/orders','c1','customer','POST',{...body,prescriptionId:'rx1'})).status).toBe(409);
    expect(db.prepare('SELECT COUNT(*) n FROM orders').get()?.n).toBe(1);
  });
  it('creates an unpaid pending order only, with no payment-provider call', async () => {
    const med: any = db.prepare("SELECT m.id FROM medicines m JOIN categories c ON c.id=m.category_id WHERE m.requires_prescription=0 AND c.requires_prescription=0 AND m.pharmacy_id IS NULL LIMIT 1").get();
    db.prepare("INSERT INTO cart_items(id,user_id,medicine_id,quantity) VALUES ('cart2','c1',?,1)").run(med.id);
    const response = await request('/api/orders','c1','customer','POST',{paymentMethod:'mpesa',deliveryAddress:'synthetic address'});
    expect(response.status).toBe(201);
    const data: any = await response.json();
    expect(data.paymentStatus).toBe('unpaid');
    expect(data.status).toBe('pending');
    expect((await request('/api/admin/orders/'+data.orderId+'/status','a1','admin','PUT',{status:'paid'})).status).toBe(400);
  });
});
