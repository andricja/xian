import bcrypt from 'bcrypt';
import { User, sequelize } from '../models/userModel.js';

function randomPassword(len=12){
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+-=';
  let out='';
  for(let i=0;i<len;i++) out += chars[Math.floor(Math.random()*chars.length)];
  return out;
}

(async ()=>{
  try{
    await sequelize.sync();
    const adminEmail = 'admin@local';
    const existing = await User.findOne({ where: { email: adminEmail } });
    if (existing) {
      console.log('Admin account already exists:', adminEmail);
      process.exit(0);
    }
    const raw = process.env.ADMIN_PASSWORD || randomPassword(12);
    const hashed = await bcrypt.hash(raw, 10);
    const admin = await User.create({ name: 'Super Admin', email: adminEmail, password: hashed, role: 'admin' });
    console.log('Created admin user:');
    console.log('  email:', adminEmail);
    console.log('  password:', raw);
    console.log('Change the password immediately after first login.');
    process.exit(0);
  }catch(err){
    console.error('Failed to create admin', err);
    process.exit(1);
  }
})();
