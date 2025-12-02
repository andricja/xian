import { sequelize } from '../models/db.js';

async function run() {
  try {
    console.log('Syncing database schema (alter:true) — this will create missing tables/columns...');
    await sequelize.sync({ alter: true });
    console.log('Database synchronized successfully.');
    process.exit(0);
  } catch (err) {
    console.error('Failed to sync database:', err);
    process.exit(1);
  }
}

run();
