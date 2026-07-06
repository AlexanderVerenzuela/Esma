const { Client } = require('pg');

const client = new Client({
  host: 'aws-1-us-west-2.pooler.supabase.com',
  port: 5432,
  database: 'postgres',
  user: 'postgres.mfkyksoprcqztanszhdt',
  password: 'd1ZOcrDoa9DAxoNa',
});

async function fix() {
  try {
    await client.connect();
    
    // Disable RLS on tenants table or add a public read policy
    await client.query(`ALTER TABLE tenants DISABLE ROW LEVEL SECURITY;`);
    console.log('Disabled RLS on tenants table.');
    
    // Also let's check categories and products RLS status
    const tables = ['tenants', 'categories', 'products', 'teams', 'site_settings', 'team_lists'];
    for (const table of tables) {
      const rlsRes = await client.query(`
        SELECT relrowsecurity FROM pg_class WHERE relname = $1
      `, [table]);
      console.log(`Table ${table} relrowsecurity:`, rlsRes.rows[0]?.relrowsecurity);
    }
  } catch (err) {
    console.error(err);
  } finally {
    await client.end();
  }
}

fix();
