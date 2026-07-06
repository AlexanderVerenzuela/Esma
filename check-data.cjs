const { Client } = require('pg');

const client = new Client({
  host: 'aws-1-us-west-2.pooler.supabase.com',
  port: 5432,
  database: 'postgres',
  user: 'postgres.mfkyksoprcqztanszhdt',
  password: 'd1ZOcrDoa9DAxoNa',
});

async function check() {
  try {
    await client.connect();
    
    console.log('--- TENANTS ---');
    const tenants = await client.query('SELECT * FROM tenants');
    console.log(tenants.rows);

    console.log('--- CATEGORIES ---');
    const categories = await client.query('SELECT * FROM categories');
    console.log(categories.rows);

    console.log('--- PRODUCTS ---');
    const products = await client.query('SELECT id, code, name, category_id, tenant_id FROM products LIMIT 5');
    console.log(products.rows);

  } catch (err) {
    console.error(err);
  } finally {
    await client.end();
  }
}

check();
