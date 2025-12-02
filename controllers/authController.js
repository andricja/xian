
      /*
    MIT License
    
    Copyright (c) 2025 Christian I. Cabrera || XianFire Framework
    Mindoro State University - Philippines

    Permission is hereby granted, free of charge, to any person obtaining a copy
    of this software and associated documentation files (the "Software"), to deal
    in the Software without restriction, including without limitation the rights
    to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
    copies of the Software, and to permit persons to whom the Software is
    furnished to do so, subject to the following conditions:

    The above copyright notice and this permission notice shall be included in all
    copies or substantial portions of the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
    IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
    FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
    AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
    LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
    OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
    SOFTWARE.
    */
    
import bcrypt from "bcrypt";
import { User, sequelize } from "../models/userModel.js";
import { Equipment } from "../models/equipmentModel.js";
import { Booking } from "../models/bookingModel.js";
import { Op } from "sequelize";

// Ensure models are synced (apply non-destructive alterations when starting)
await sequelize.sync({ alter: true });

export const loginPage = (req, res) => res.render("login", { title: "Login" });
export const registerPage = (req, res) => res.render("register", { title: "Register" });
export const forgotPasswordPage = (req, res) => res.render("forgotpassword", { title: "Forgot Password" });

// Render dashboard page (HTML + client-side fetch will populate stats)
export const dashboardPage = (req, res) => {
  if (!req.session.userId) return res.redirect("/login");
  res.render("dashboard_user_new", { title: "Dashboard" });
};

// Optional helper: redirect to admin dashboard if user has admin role
export const redirectByRole = async (req, res) => {
  if (!req.session.userId) return res.redirect('/login');
  try {
    const user = await User.findByPk(req.session.userId);
    if (user && user.role === 'admin') return res.redirect('/admin/dashboard');
    return res.redirect('/dashboard');
  } catch (err) {
    console.error(err);
    return res.redirect('/dashboard');
  }
};

// API endpoint that returns dashboard statistics as JSON
export const dashboardStats = async (req, res) => {
  if (!req.session.userId) return res.status(401).json({ error: "Unauthorized" });

  try {
    const today = new Date();
    const totalEquipment = await Equipment.count();
    const available = await Equipment.count({ where: { status: "available" } });
    const rented = await Equipment.count({ where: { status: "rented" } });
    const maintenanceDue = await Equipment.count({ where: { nextMaintenance: { [Op.lte]: today } } });

    const upcomingBookings = await Booking.findAll({
      where: { startDate: { [Op.gte]: today } },
      order: [["startDate", "ASC"]],
      limit: 6,
    });

    res.json({ totalEquipment, available, rented, maintenanceDue, upcomingBookings });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

export const loginUser = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ where: { email } });
  if (!user) return res.send("User not found");
  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.send("Incorrect password");
  req.session.userId = user.id;
  // Redirect based on role
  if (user.role === 'admin') return res.redirect('/admin/dashboard');
  return res.redirect('/dashboard');
};

export const registerUser = async (req, res) => {
  const { name, email, password } = req.body;
  // prevent registering the reserved admin email via public registration
  const RESERVED_ADMIN_EMAIL = 'admin@local';
  if (email && email.toLowerCase() === RESERVED_ADMIN_EMAIL) {
    // use flash message and redirect back to registration form
    if (req && req.flash) req.flash('error_msg', 'Registration with this email is not allowed.');
    return res.redirect('/register');
  }
  const hashed = await bcrypt.hash(password, 10);
  // Always create regular users via public registration
  const user = await User.create({ name, email, password: hashed, role: 'user' });
  req.session.userId = user.id;
  res.redirect("/dashboard");
};

export const logoutUser = (req, res) => {
  req.session.destroy();
  res.redirect("/login");
};

// Get current user's profile
export const getUserProfile = async (req, res) => {
  if (!req.session || !req.session.userId) return res.status(401).json({ error: 'Unauthorized' });
  try {
    const user = await User.findByPk(req.session.userId);
    if (!user) return res.status(404).json({ error: 'User not found' });
    return res.json({ name: user.name, email: user.email, phone: user.phone || '', createdAt: user.createdAt });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
};

// Update current user's profile
export const updateUserProfile = async (req, res) => {
  if (!req.session || !req.session.userId) return res.status(401).json({ error: 'Unauthorized' });
  try {
    const { firstName, lastName, email, phone } = req.body;
    const RESERVED_ADMIN_EMAIL = 'admin@local';
    if (email && email.toLowerCase() === RESERVED_ADMIN_EMAIL) return res.status(403).json({ error: 'Cannot use reserved email' });

    const user = await User.findByPk(req.session.userId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    const fullName = [firstName || '', lastName || ''].join(' ').trim() || user.name;
    user.name = fullName;
    if (email) user.email = email;
    if (typeof phone !== 'undefined') user.phone = phone;
    await user.save();

    return res.json({ name: user.name, email: user.email, phone: user.phone || '', createdAt: user.createdAt });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
};

// Update current user's password
export const updateUserPassword = async (req, res) => {
  if (!req.session || !req.session.userId) return res.status(401).json({ error: 'Unauthorized' });
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findByPk(req.session.userId);
    if (!user) return res.status(404).json({ error: 'User not found' });
    const match = await bcrypt.compare(currentPassword || '', user.password);
    if (!match) return res.status(400).json({ error: 'Current password incorrect' });
    const hashed = await bcrypt.hash(newPassword, 10);
    user.password = hashed;
    await user.save();
    return res.json({ success: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
};
