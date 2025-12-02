import { Equipment } from "../models/equipmentModel.js";
import { Booking } from "../models/bookingModel.js";

export const getEquipmentList = async (req, res) => {
  try {
    const items = await Equipment.findAll({ limit: 24, order: [['id','DESC']] });
    res.json(items);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load equipment' });
  }
};

export const adminDashboardPage = (req, res) => {
  if (!req.session || !req.session.userId) return res.redirect('/login');
  // simple role check: in future read from DB; for now allow any logged-in user
  // render the new AdminLTE-inspired dashboard
  res.render('admin_dashboard_new', { title: 'Admin Dashboard' });
};
