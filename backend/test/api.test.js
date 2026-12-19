const { test, describe, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const bcrypt = require('bcryptjs');

process.env.JWT_SECRET = 'test-secret-for-unit-suite';
delete process.env.GOOGLE_CLIENT_ID;
delete process.env.GOOGLE_CLIENT_SECRET;

const User = require('../models/User');
const MenuItem = require('../models/MenuItem');
const Order = require('../models/Order');
const Stock = require('../models/Stock');
const app = require('../server');

let server;
let baseUrl;

// Simple in-memory stores for mocked Mongoose models
const store = {
  users: [],
  menu: [],
  orders: [],
  stock: [],
};

function makeId(prefix, n) {
  return `${prefix}_${n}`;
}

function installModelStubs() {
  let seq = 1;

  User.findOne = async (query) => {
    return (
      store.users.find((u) => {
        if (query.email && u.email === query.email) return true;
        if (query.$or) {
          return query.$or.some(
            (c) => (c.email && u.email === c.email) || (c.googleId && u.googleId === c.googleId)
          );
        }
        return false;
      }) || null
    );
  };
  User.findById = (id) => ({
    select: async () => {
      const u = store.users.find((item) => String(item._id) === String(id));
      if (!u) return null;
      const { password, ...rest } = u;
      return rest;
    },
  });
  User.prototype.save = async function saveUser() {
    const id = this._id ? String(this._id) : makeId('usr', seq++);
    const record = {
      _id: id,
      name: this.name,
      email: this.email,
      password: this.password,
      role: this.role || 'customer',
      googleId: this.googleId,
    };
    const idx = store.users.findIndex((u) => String(u._id) === id);
    if (idx >= 0) store.users[idx] = record;
    else store.users.push(record);
    return record;
  };

  MenuItem.find = async (filter = {}) => {
    return store.menu.filter((m) => {
      if (filter.available !== undefined && m.available !== filter.available) return false;
      if (filter.category && m.category !== filter.category) return false;
      return true;
    });
  };
  MenuItem.findById = async (id) => store.menu.find((m) => String(m._id) === String(id)) || null;

  Order.prototype.save = async function saveOrder() {
    const id = this._id ? String(this._id) : makeId('ord', seq++);
    const record = {
      _id: id,
      customer: String(this.customer),
      items: this.items.map((i) => ({
        menuItem: String(i.menuItem),
        quantity: i.quantity,
        price: i.price,
      })),
      totalAmount: this.totalAmount,
      status: this.status || 'pending',
    };
    store.orders.push(record);
    return record;
  };
  Order.find = (filter = {}) => {
    const matches = store.orders.filter(
      (o) => !filter.customer || String(o.customer) === String(filter.customer)
    );
    const enriched = matches.map((o) => ({
      ...o,
      customer: store.users.find((u) => u._id === o.customer) || o.customer,
      items: o.items.map((i) => ({
        ...i,
        menuItem: store.menu.find((m) => m._id === i.menuItem) || i.menuItem,
      })),
    }));
    return {
      populate() {
        return this;
      },
      then(resolve, reject) {
        return Promise.resolve(enriched).then(resolve, reject);
      },
    };
  };
  Order.findByIdAndUpdate = async (id, update) => {
    const idx = store.orders.findIndex((o) => String(o._id) === String(id));
    if (idx < 0) return null;
    store.orders[idx] = { ...store.orders[idx], ...update };
    return store.orders[idx];
  };
  Order.countDocuments = async (filter = {}) => {
    if (!filter.status) return store.orders.length;
    return store.orders.filter((o) => o.status === filter.status).length;
  };
  Order.aggregate = async () => {
    const delivered = store.orders.filter((o) => o.status === 'delivered');
    const totalRevenue = delivered.reduce((sum, o) => sum + o.totalAmount, 0);
    const itemsSold = delivered.reduce(
      (sum, o) => sum + o.items.reduce((s, i) => s + i.quantity, 0),
      0
    );
    return delivered.length ? [{ _id: null, totalRevenue, itemsSold }] : [];
  };

  Stock.find = async () => store.stock;
  Stock.prototype.save = async function saveStock() {
    const id = this._id ? String(this._id) : makeId('stk', seq++);
    const record = {
      _id: id,
      itemName: this.itemName,
      quantity: this.quantity,
      unit: this.unit || 'kg',
      minThreshold: this.minThreshold ?? 10,
    };
    store.stock.push(record);
    return record;
  };
  Stock.findByIdAndUpdate = async (id, update) => {
    const idx = store.stock.findIndex((s) => String(s._id) === String(id));
    if (idx < 0) return null;
    store.stock[idx] = { ...store.stock[idx], ...update };
    return store.stock[idx];
  };
}

async function api(pathname, options = {}) {
  const res = await fetch(`${baseUrl}${pathname}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const text = await res.text();
  let body = null;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = text;
  }
  return { status: res.status, body };
}

describe('Restaurant Backend REST API', () => {
  before(async () => {
    installModelStubs();
    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const addr = server.address();
    baseUrl = `http://127.0.0.1:${addr.port}`;
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
  });

  beforeEach(async () => {
    store.users = [
      {
        _id: 'usr_staff',
        name: 'Staff User',
        email: 'staff@example.com',
        password: await bcrypt.hash('secret123', 10),
        role: 'staff',
      },
      {
        _id: 'usr_admin',
        name: 'Admin User',
        email: 'admin@example.com',
        password: await bcrypt.hash('secret123', 10),
        role: 'admin',
      },
    ];
    store.menu = [
      {
        _id: 'menu_1',
        name: 'Butter Chicken',
        description: 'Rich tomato gravy',
        price: 15,
        category: 'Indian',
        available: true,
      },
      {
        _id: 'menu_2',
        name: 'Hakka Noodles',
        description: 'Stir-fried noodles',
        price: 10,
        category: 'Chinese',
        available: true,
      },
    ];
    store.orders = [];
    store.stock = [
      { _id: 'stk_1', itemName: 'Rice', quantity: 25, unit: 'kg', minThreshold: 5 },
    ];
  });

  test('health and Google OAuth status endpoints work', async () => {
    const health = await api('/api/health');
    assert.equal(health.status, 200);
    assert.equal(health.body.status, 'ok');
    assert.equal(health.body.googleOAuthConfigured, false);

    const googleStatus = await api('/api/auth/google/status');
    assert.equal(googleStatus.status, 200);
    assert.equal(googleStatus.body.configured, false);

    const googleInit = await api('/api/auth/google');
    assert.equal(googleInit.status, 503);
  });

  test('customer registration, login, and /me flow works via /api/auth', async () => {
    const reg = await api('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Alice',
        email: 'alice@example.com',
        password: 'password123',
        role: 'customer',
      }),
    });
    assert.equal(reg.status, 201);
    assert.equal(reg.body.user.role, 'customer');

    const login = await api('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'alice@example.com', password: 'password123' }),
    });
    assert.equal(login.status, 200);
    assert.ok(login.body.token);

    const me = await api('/api/auth/me', {
      headers: { Authorization: `Bearer ${login.body.token}` },
    });
    assert.equal(me.status, 200);
    assert.equal(me.body.email, 'alice@example.com');
  });

  test('menu browsing and category filter return expected items', async () => {
    const all = await api('/api/menu');
    assert.equal(all.status, 200);
    assert.equal(all.body.length, 2);

    const indian = await api('/api/menu/category/Indian');
    assert.equal(indian.status, 200);
    assert.equal(indian.body.length, 1);
    assert.equal(indian.body[0].name, 'Butter Chicken');
  });

  test('customer order creation, staff status updates, and admin stats/stock work', async () => {
    await api('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Bob',
        email: 'bob@example.com',
        password: 'password123',
      }),
    });
    const customerLogin = await api('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'bob@example.com', password: 'password123' }),
    });
    const customerToken = customerLogin.body.token;

    const unauthOrder = await api('/api/orders', {
      method: 'POST',
      body: JSON.stringify({ items: [{ menuItem: 'menu_1', quantity: 2 }] }),
    });
    assert.equal(unauthOrder.status, 401);

    const created = await api('/api/orders', {
      method: 'POST',
      headers: { Authorization: `Bearer ${customerToken}` },
      body: JSON.stringify({
        items: [
          { menuItem: 'menu_1', quantity: 2 },
          { menuItem: 'menu_2', quantity: 1 },
        ],
      }),
    });
    assert.equal(created.status, 201);
    assert.equal(created.body.totalAmount, 40);

    const staffLogin = await api('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'staff@example.com', password: 'secret123' }),
    });
    const staffToken = staffLogin.body.token;

    const badStatus = await api(`/api/orders/${created.body._id}/status`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${staffToken}` },
      body: JSON.stringify({ status: 'cancelled' }),
    });
    assert.equal(badStatus.status, 400);

    const delivered = await api(`/api/orders/${created.body._id}/status`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${staffToken}` },
      body: JSON.stringify({ status: 'delivered' }),
    });
    assert.equal(delivered.status, 200);
    assert.equal(delivered.body.status, 'delivered');

    const adminLogin = await api('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'admin@example.com', password: 'secret123' }),
    });
    const adminToken = adminLogin.body.token;

    const stats = await api('/api/admin/stats', {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(stats.status, 200);
    assert.equal(stats.body.totalOrders, 1);
    assert.equal(stats.body.completedOrders, 1);
    assert.equal(stats.body.totalRevenue, 40);
    assert.equal(stats.body.itemsSold, 3);

    const stockList = await api('/api/admin/stock', {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(stockList.status, 200);
    assert.equal(stockList.body.length, 1);

    const stockAdd = await api('/api/admin/stock', {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ itemName: 'Paneer', quantity: 12, unit: 'kg', minThreshold: 4 }),
    });
    assert.equal(stockAdd.status, 201);
    assert.equal(stockAdd.body.itemName, 'Paneer');
  });
});
