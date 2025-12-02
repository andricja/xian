import { sequelize } from '../models/db.js';
import { User } from '../models/userModel.js';
import { Equipment } from '../models/equipmentModel.js';
import { Booking } from '../models/bookingModel.js';
import bcrypt from 'bcrypt';

async function seed(){
  // sync with alter to update DB schema to match models (dev only)
  await sequelize.sync({ alter: true });
  const hashed = await bcrypt.hash('adminpass', 10);
  await User.create({ name: 'Admin', email: 'admin@local', password: hashed, role: 'admin' }).catch(()=>{});
  await User.create({ name: 'Demo User', email: 'user@local', password: await bcrypt.hash('userpass',10) }).catch(()=>{});

  await Equipment.bulkCreate([
    { name: 'Small Tractor', type: 'Tractor', owner: 'Juan', status: 'available', location: 'San Teodoro', pricePerDay: 290.00 },
    { name: 'Threshing Machine', type: 'Thresher', owner: 'Pedro', status: 'rented', location: 'Baco', pricePerDay: 190.00 },
    { name: 'Rotavator', type: 'Tiller', owner: 'Coop1', status: 'maintenance', location: 'Naujan', pricePerDay: 490.00 }
  ], { ignoreDuplicates: true });

  // create a sample booking
  await Booking.create({ equipmentId: 2, renterName: 'Maribel', startDate: new Date(), endDate: new Date(Date.now()+2*24*3600*1000), status: 'active' }).catch(()=>{});

  console.log('Seed complete');
  process.exit(0);
}

seed().catch(e=>{ console.error(e); process.exit(1); });
