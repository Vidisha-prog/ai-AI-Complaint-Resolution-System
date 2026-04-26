const fs = require('fs');
const path = require('path');
const supabase = require('./supabaseClient');

const DB_PATH = path.join(__dirname, 'db.json');

async function migrate() {
  console.log('--- Starting Migration to Supabase ---');

  if (!fs.existsSync(DB_PATH)) {
    console.error('db.json not found!');
    return;
  }

  const db = JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));

  // 1. Migrate Users
  console.log(`Migrating ${db.users.length} users...`);
  for (const user of db.users) {
    const { error } = await supabase
      .from('users')
      .upsert({
        id: user.id,
        name: user.name,
        email: user.email,
        password: user.password,
        joined_date: user.joinedDate
      });
    
    if (error) {
      console.warn(`Error migrating user ${user.email}:`, error.message);
      if (error.code === '42P01') {
        process.exit(1);
      }
    }
  }

  // 2. Migrate Complaints
  console.log(`Migrating ${db.complaints.length} complaints...`);
  for (const c of db.complaints) {
    const { error } = await supabase
      .from('complaints')
      .upsert({
        id: c.id,
        user_id: c.userId,
        text: c.text,
        location: c.location,
        contact: c.contact,
        category: c.category,
        priority: c.priority,
        department: c.department,
        status: c.status,
        created_at: c.date
      });
    
    if (error) {
      console.warn(`Error migrating complaint ${c.id}:`, error.message);
    }
  }

  console.log('--- Migration Finished ---');
}

migrate();
