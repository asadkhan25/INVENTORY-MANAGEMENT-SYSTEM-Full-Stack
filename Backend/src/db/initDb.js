import bcrypt from 'bcryptjs';
import { pool } from './pool.js';

const makeProductSvg = (emoji, bgStart, bgEnd, label) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bgStart}"/>
        <stop offset="100%" stop-color="${bgEnd}"/>
      </linearGradient>
    </defs>
    <rect width="600" height="400" fill="url(#g)"/>
    <circle cx="300" cy="175" r="85" fill="rgba(255,255,255,0.16)"/>
    <text x="300" y="198" font-size="84" text-anchor="middle" dominant-baseline="middle">${emoji}</text>
    <text x="300" y="315" font-family="system-ui, -apple-system, sans-serif" font-size="24" font-weight="600" fill="rgba(255,255,255,0.92)" text-anchor="middle">${label}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

export const DEMO_ACCOUNTS = [
  {
    role: 'admin',
    name: 'Asad Khan (Demo Admin)',
    email: 'admin@inventorydemo.com',
    password: process.env.DEMO_ADMIN_PASSWORD || 'Admin@123',
    title: 'System Administrator',
    description: 'Full access to users, product catalog CRUD, stock levels, and order status management.',
  },
  {
    role: 'user',
    name: 'Portfolio Visitor (Demo User)',
    email: 'user@inventorydemo.com',
    password: process.env.DEMO_USER_PASSWORD || 'User@123',
    title: 'Customer / Standard User',
    description: 'Browse inventory catalog, place orders with live stock checks, track statuses, and download invoices.',
  },
];

const DEMO_PRODUCTS = [
  {
    name: 'MacBook Pro 16" M4',
    description: 'Apple M4 Pro chip, 24GB unified memory, 1TB NVMe SSD — ideal for engineering teams.',
    price: 485000,
    stock: 14,
    image_path: makeProductSvg('💻', '#4f46e5', '#7c3aed', 'MacBook Pro 16"'),
  },
  {
    name: 'Dell UltraSharp 27" 4K Monitor',
    description: 'IPS Black panel with 98% DCI-P3 coverage and 90W USB-C power delivery hub.',
    price: 128500,
    stock: 22,
    image_path: makeProductSvg('🖥️', '#0284c7', '#2563eb', 'UltraSharp 4K'),
  },
  {
    name: 'Keychron Q1 Mechanical Keyboard',
    description: 'CNC aluminum gasket-mounted custom keyboard with hot-swappable tactile switches.',
    price: 34900,
    stock: 35,
    image_path: makeProductSvg('⌨️', '#0d9488', '#059669', 'Keychron Q1 Pro'),
  },
  {
    name: 'Logitech MX Master 3S Mouse',
    description: '8000 DPI darkfield sensor with MagSpeed electromagnetic scrolling and multi-device sync.',
    price: 24500,
    stock: 42,
    image_path: makeProductSvg('🖱️', '#334155', '#0f172a', 'MX Master 3S'),
  },
  {
    name: 'Sony WH-1000XM5 Headphones',
    description: 'Industry-leading active noise cancellation with 30-hour battery life and multipoint audio.',
    price: 89000,
    stock: 4,
    image_path: makeProductSvg('🎧', '#db2777', '#9333ea', 'Sony WH-1000XM5'),
  },
  {
    name: 'USB-C 10-in-1 Docking Station',
    description: 'Dual 4K HDMI, Gigabit Ethernet, SD/TF card reader, and 100W PD pass-through.',
    price: 16500,
    stock: 0,
    image_path: makeProductSvg('🔌', '#ea580c', '#dc2626', 'USB-C Dock'),
  },
];

let initPromise = null;

export async function createTables(client = pool) {
  await client.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) NOT NULL UNIQUE,
      password TEXT NOT NULL,
      role VARCHAR(50) NOT NULL DEFAULT 'user',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS products (
      id SERIAL PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      description TEXT DEFAULT '',
      price NUMERIC(12, 2) NOT NULL CHECK (price >= 0),
      stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
      image_path TEXT DEFAULT '',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS orders (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      total_price NUMERIC(12, 2) NOT NULL CHECK (total_price >= 0),
      status VARCHAR(50) NOT NULL DEFAULT 'pending',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id SERIAL PRIMARY KEY,
      order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      product_id INTEGER REFERENCES products(id) ON DELETE SET NULL,
      quantity INTEGER NOT NULL CHECK (quantity > 0),
      price NUMERIC(12, 2) NOT NULL CHECK (price >= 0)
    );

    CREATE TABLE IF NOT EXISTS tokens (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      access_token TEXT NOT NULL,
      refresh_token TEXT NOT NULL UNIQUE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      access_expires_at TIMESTAMP NOT NULL,
      refresh_expires_at TIMESTAMP NOT NULL,
      is_revoked BOOLEAN DEFAULT FALSE,
      revoked_at TIMESTAMP NULL
    );

    CREATE INDEX IF NOT EXISTS idx_tokens_user_id ON tokens(user_id);
    CREATE INDEX IF NOT EXISTS idx_tokens_refresh_token ON tokens(refresh_token);
    CREATE INDEX IF NOT EXISTS idx_tokens_user_refresh ON tokens(user_id, refresh_token);
    CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id);
  `);
}

export async function seedDemoData(forceReset = false) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await createTables(client);

    if (forceReset) {
      await client.query('TRUNCATE TABLE tokens, order_items, orders, products, users RESTART IDENTITY CASCADE');
    }

    // Ensure demo accounts exist
    const userIdsByEmail = {};
    for (const acct of DEMO_ACCOUNTS) {
      const existing = await client.query('SELECT id FROM users WHERE email = $1', [acct.email]);
      if (existing.rows.length > 0) {
        userIdsByEmail[acct.email] = existing.rows[0].id;
      } else {
        const hashed = await bcrypt.hash(acct.password, 10);
        const inserted = await client.query(
          'INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4) RETURNING id',
          [acct.name, acct.email, hashed, acct.role]
        );
        userIdsByEmail[acct.email] = inserted.rows[0].id;
      }
    }

    // Add a secondary sample user if users count <= 2
    const { rows: userCountRows } = await client.query('SELECT COUNT(*)::int AS count FROM users');
    let saraId = null;
    if (userCountRows[0].count <= 2) {
      const saraEmail = 'sara.ahmed@inventorydemo.com';
      const existingSara = await client.query('SELECT id FROM users WHERE email = $1', [saraEmail]);
      if (existingSara.rows.length === 0) {
        const hashedSara = await bcrypt.hash('User@123', 10);
        const saraRes = await client.query(
          'INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4) RETURNING id',
          ['Sara Ahmed', saraEmail, hashedSara, 'user']
        );
        saraId = saraRes.rows[0].id;
      } else {
        saraId = existingSara.rows[0].id;
      }
    }

    // Seed products if empty
    const { rows: prodCountRows } = await client.query('SELECT COUNT(*)::int AS count FROM products');
    let seededProducts = [];
    if (prodCountRows[0].count === 0) {
      for (const item of DEMO_PRODUCTS) {
        const res = await client.query(
          `INSERT INTO products (name, description, price, stock, image_path)
           VALUES ($1, $2, $3, $4, $5) RETURNING id, price`,
          [item.name, item.description, item.price, item.stock, item.image_path]
        );
        seededProducts.push(res.rows[0]);
      }
    }

    // Seed sample orders if orders table is empty
    const { rows: orderCountRows } = await client.query('SELECT COUNT(*)::int AS count FROM orders');
    if (orderCountRows[0].count === 0 && seededProducts.length >= 4) {
      const demoUserId = userIdsByEmail['user@inventorydemo.com'];
      const orderSpecs = [
        {
          userId: demoUserId,
          status: 'delivered',
          items: [
            { product: seededProducts[2], quantity: 1 },
            { product: seededProducts[3], quantity: 2 },
          ],
        },
        {
          userId: demoUserId,
          status: 'shipped',
          items: [{ product: seededProducts[1], quantity: 1 }],
        },
        {
          userId: saraId || demoUserId,
          status: 'pending',
          items: [{ product: seededProducts[0], quantity: 1 }],
        },
      ];

      for (const spec of orderSpecs) {
        const total = spec.items.reduce(
          (sum, it) => sum + Number(it.product.price) * it.quantity,
          0
        );
        const orderRes = await client.query(
          'INSERT INTO orders (user_id, total_price, status) VALUES ($1, $2, $3) RETURNING id',
          [spec.userId, total, spec.status]
        );
        const orderId = orderRes.rows[0].id;
        for (const it of spec.items) {
          await client.query(
            'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES ($1, $2, $3, $4)',
            [orderId, it.product.id, it.quantity, it.product.price]
          );
        }
      }
    }

    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function ensureDbReady() {
  if (!initPromise) {
    initPromise = seedDemoData(false).catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
}
