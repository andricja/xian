// Archive booking (set status to 'archived')
export const archiveBooking = async (req, res) => {
  try {
    const id = req.params.id;
    const booking = await Booking.findByPk(id);
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    booking.status = 'archived';
    await booking.save();
    res.json({ success: true });
  } catch (err) {
    console.error('Failed to archive booking', err);
    res.status(500).json({ error: 'Failed to archive booking' });
  }
};
// Restore booking (set status to 'active')
export const restoreBooking = async (req, res) => {
  try {
    const id = req.params.id;
    const booking = await Booking.findByPk(id);
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    booking.status = 'active';
    await booking.save();
    res.json({ success: true });
  } catch (err) {
    console.error('Failed to restore booking', err);
    res.status(500).json({ error: 'Failed to restore booking' });
  }
};
import { Booking } from "../models/bookingModel.js";
import { Equipment } from "../models/equipmentModel.js";
import { User } from "../models/userModel.js";

export const bookingPage = (req, res) => {
  res.render('rental_booking_new', { title: 'Rental Booking' });
};

export const apiGetBookings = async (req, res) => {
  try {
    const list = await Booking.findAll({ order: [['startDate','ASC']] });

    // attach equipment info to each booking for richer client display without requiring associations
    const equipmentIds = [...new Set(list.map(b => b.equipmentId).filter(Boolean))];
    let equipmentMap = {};
    if (equipmentIds.length > 0) {
      const equips = await Equipment.findAll({ where: { id: equipmentIds } });
      equipmentMap = equips.reduce((acc, e) => { acc[e.id] = e; return acc; }, {});
    }

    const payload = list.map(b => {
      const be = b.toJSON();
      const eq = equipmentMap[be.equipmentId];
      be.equipmentName = eq ? eq.name : null;
      be.equipmentPricePerDay = eq ? eq.pricePerDay : null;
      return be;
    });

    res.json(payload);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load bookings' });
  }
};

export const createBooking = async (req, res) => {
  // Create handler:
  // - uses logged-in user's name when available
  // - validates equipment exists and dates are sensible
  try {
    if (!req.session || !req.session.userId) return res.status(401).json({ error: 'Unauthorized' });

    const { equipmentId, renterName: bodyRenter, startDate, endDate } = req.body;

    if (!equipmentId) return res.status(400).json({ error: 'equipmentId is required' });
    if (!startDate || !endDate) return res.status(400).json({ error: 'startDate and endDate are required' });

    const start = new Date(startDate);
    const end = new Date(endDate);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return res.status(400).json({ error: 'Invalid date format' });
    if (end < start) return res.status(400).json({ error: 'endDate must be after or equal to startDate' });

    // Ensure equipment exists
    const equip = await Equipment.findByPk(equipmentId);
    if (!equip) return res.status(404).json({ error: 'Equipment not found' });

    // Resolve renter name from session user when possible
    let renterName = bodyRenter || 'Renter';
    try {
      const user = await User.findByPk(req.session.userId);
      if (user && user.name) renterName = user.name;
    } catch (e) {
      // ignore and fall back to bodyRenter or generic
    }

    const bk = await Booking.create({ equipmentId, renterName, startDate: start, endDate: end, status: 'booked' });

    // Return created resource with 201
    return res.status(201).json(bk);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create booking' });
  }
};

export const approveBooking = async (req, res) => {
  try {
    const id = req.params.id;
    const booking = await Booking.findByPk(id);
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    booking.status = 'approved';
    await booking.save();
    res.json(booking);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to approve booking' });
  }
};
