// Restore user (set status to 'active')
export const restoreUser = async (req, res) => {
  try {
    const id = req.params.id;
    const user = await User.findByPk(id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    user.status = 'active';
    await user.save();
    res.json({ success: true });
  } catch (err) {
    console.error('Failed to restore user', err);
    res.status(500).json({ error: 'Failed to restore user' });
  }
};
// Archive user (set status to 'archived')
export const archiveUser = async (req, res) => {
  try {
    const id = req.params.id;
    const user = await User.findByPk(id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    user.status = 'archived';
    await user.save();
    res.json({ success: true });
  } catch (err) {
    console.error('Failed to archive user', err);
    res.status(500).json({ error: 'Failed to archive user' });
  }
};
import { Equipment } from "../models/equipmentModel.js";
import { Booking } from "../models/bookingModel.js";
import { User } from "../models/userModel.js";
import { Op } from "sequelize";
import fs from 'fs';
import path from 'path';

export const manageEquipmentPage = (req, res) => {
  res.render('admin_equipment_new', { title: 'Manage Equipment' });
};

export const manageBookingsPage = (req, res) => {
  res.render('admin_bookings_new', { title: 'Manage Bookings' });
};

export const usersPage = (req, res) => {
  res.render('admin_users_new', { title: 'Users' });
};

export const adminReportsPage = (req, res) => {
  res.render('admin_reports_new', { title: 'Reports' });
};

export const adminSettingsPage = (req, res) => {
  res.render('admin_settings_new', { title: 'Settings' });
};

// Admin API: list users (for admin UI)
export const getUsers = async (req, res) => {
  try {
    const users = await User.findAll({ order: [['createdAt', 'DESC']] });
    // map to safe payload
    const payload = users.map(u => {
      // derive firstName/lastName if possible
      let firstName = '';
      let lastName = '';
      if (u.name) {
        const parts = u.name.split(' ');
        firstName = parts.shift() || '';
        lastName = parts.join(' ') || '';
      }
      return {
        id: u.id,
        firstName,
        lastName,
        name: u.name,
        email: u.email,
        phone: u.phone || '',
        role: u.role || 'user',
        status: u.status || 'active',
        createdAt: u.createdAt
      };
    });
    res.json(payload);
  } catch (err) {
    console.error('Failed to list users', err);
    res.status(500).json({ error: 'Failed to list users' });
  }
};

// Admin API: create user
export const createUser = async (req, res) => {
  try {
    const { firstName, lastName, email, phone, role, status, password } = req.body;
    const RESERVED_ADMIN_EMAIL = 'admin@local';
    if (email && email.toLowerCase() === RESERVED_ADMIN_EMAIL) return res.status(403).json({ error: 'Reserved email' });

    const name = `${(firstName||'').trim()} ${(lastName||'').trim()}`.trim() || 'User';
    const bcrypt = (await import('bcrypt')).default;
    const pwd = password && password.length > 0 ? password : Math.random().toString(36).slice(-8);
    const hashed = await bcrypt.hash(pwd, 10);

    const u = await User.create({ name, email, phone, role: role || 'user', status: status || 'active', password: hashed });
    return res.status(201).json({ id: u.id, email: u.email, password: pwd });
  } catch (err) {
    console.error('Failed to create user', err);
    res.status(500).json({ error: 'Failed to create user' });
  }
};

// Admin API: delete user
export const deleteUser = async (req, res) => {
  try {
    const id = req.params.id;
    const u = await User.findByPk(id);
    if (!u) return res.status(404).json({ error: 'User not found' });
    await u.destroy();
    return res.json({ success: true });
  } catch (err) {
    console.error('Failed to delete user', err);
    res.status(500).json({ error: 'Failed to delete user' });
  }
};

// Admin API: create equipment
export const createEquipment = async (req, res) => {
  try {
    // When using multer, file will be available at req.file and form fields at req.body
    const { name, type, owner, status, location, pricePerDay, imageUrl } = req.body;
    let finalImageUrl = imageUrl;
    if (req.file) {
      // ensure uploads directory is served from /uploads
      const uploadsPath = path.join(process.cwd(), 'public', 'uploads');
      if (!fs.existsSync(uploadsPath)) fs.mkdirSync(uploadsPath, { recursive: true });
      finalImageUrl = `/uploads/${req.file.filename}`;
    }
    const eq = await Equipment.create({ name, type, owner, status, location, pricePerDay, imageUrl: finalImageUrl });
    res.status(201).json(eq);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create equipment' });
  }
};

// Admin API: update equipment (supports image upload)
export const updateEquipment = async (req, res) => {
  try {
    const id = req.params.id;
    const eq = await Equipment.findByPk(id);
    if (!eq) return res.status(404).json({ error: 'Equipment not found' });

    const { name, type, owner, status, location, pricePerDay, imageUrl } = req.body;
    if (req.file) {
      const uploadsPath = path.join(process.cwd(), 'public', 'uploads');
      if (!fs.existsSync(uploadsPath)) fs.mkdirSync(uploadsPath, { recursive: true });
      eq.imageUrl = `/uploads/${req.file.filename}`;
    } else if (typeof imageUrl !== 'undefined') {
      eq.imageUrl = imageUrl;
    }

    if (typeof name !== 'undefined') eq.name = name;
    if (typeof type !== 'undefined') eq.type = type;
    if (typeof owner !== 'undefined') eq.owner = owner;
    if (typeof status !== 'undefined') eq.status = status;
    if (typeof location !== 'undefined') eq.location = location;
    if (typeof pricePerDay !== 'undefined') eq.pricePerDay = pricePerDay;

    await eq.save();
    res.json(eq);
  } catch (err) {
    console.error('Failed to update equipment', err);
    res.status(500).json({ error: 'Failed to update equipment' });
  }
};

// Admin API: delete equipment
export const deleteEquipment = async (req, res) => {
  try {
    const id = req.params.id;
    const eq = await Equipment.findByPk(id);
    if (!eq) return res.status(404).json({ error: 'Equipment not found' });
    // Optionally remove file on disk if stored in /uploads
    if (eq.imageUrl && eq.imageUrl.startsWith('/uploads/')) {
      const filePath = path.join(process.cwd(), 'public', eq.imageUrl.replace(/^\//, ''));
      try { if (fs.existsSync(filePath)) fs.unlinkSync(filePath); } catch(e) { console.warn('Failed to remove image file', e); }
    }
    await eq.destroy();
    res.json({ success: true });
  } catch (err) {
    console.error('Failed to delete equipment', err);
    res.status(500).json({ error: 'Failed to delete equipment' });
  }
};

// Admin API: export report (CSV) combining equipment and bookings
export const exportReport = async (req, res) => {
  try {
    const equipments = await Equipment.findAll({ order: [['id','ASC']] });
    const bookings = await Booking.findAll({ order: [['id','ASC']] });

    let csv = 'type,source,id,name,owner,status,location,pricePerDay,startDate,endDate,bookingStatus\n';
    equipments.forEach(e => {
      csv += `equipment,db,${e.id},"${e.name}","${e.owner}",${e.status || ''},"${e.location || ''}",${e.pricePerDay || 0},,,\n`;
    });
    bookings.forEach(b => {
      csv += `booking,db,${b.id},, , , , ,${b.startDate || ''},${b.endDate || ''},${b.status || ''}\n`;
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="ferms_report.csv"');
    res.send(csv);
  } catch (err) {
    console.error(err);
    res.status(500).send('Failed to export report');
  }
};

// Admin API: simple health check for UI
export const adminHealth = async (req, res) => {
  try {
    // quick DB checks
    const eqCount = await Equipment.count();
    const bkCount = await Booking.count();

    const mem = process.memoryUsage();
    const memoryMb = Math.round((mem.rss || 0) / 1024 / 1024);
    const uptime = Math.round(process.uptime());

    res.json({
      database: `OK (equipment:${eqCount}, bookings:${bkCount})`,
      api: 'OK',
      memory: `${memoryMb} MB`,
      uptime: `${uptime}s`
    });
  } catch (err) {
    console.error('Health check failed', err);
    res.status(500).json({ database: 'ERROR', api: 'ERROR', memory: null, uptime: null });
  }
};
