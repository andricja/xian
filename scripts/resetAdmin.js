import bcrypt from 'bcrypt';
import { User, sequelize } from '../models/userModel.js';

async function reset(password='adminpass'){
  try{
    await sequelize.sync();
    const email = 'admin@local';
    const hashed = await bcrypt.hash(password, 10);
    const existing = await User.findOne({ where: { email } });
    if(existing){
      existing.password = hashed;
      existing.role = 'admin';
      await existing.save();
      console.log('Updated admin password for', email);
    } else {
      await User.create({ name: 'Admin', email, password: hashed, role: 'admin' });
      console.log('Created admin user', email);
    }
    console.log('Admin credentials set to:', email, '/', password);
    process.exit(0);
  }catch(err){
    console.error('Failed to reset admin', err);
    process.exit(1);
  }
}

const pw = process.env.ADMIN_PASSWORD || 'adminpass';
reset(pw);
