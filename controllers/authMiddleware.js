import { User } from "../models/userModel.js";

export const isAuthenticated = (req, res, next) => {
  if (req.session && req.session.userId) return next();
  return res.redirect('/login');
};

export const isAdmin = async (req, res, next) => {
  if (!req.session || !req.session.userId) return res.redirect('/login');
  try {
    const user = await User.findByPk(req.session.userId);
    // Only allow the designated super-admin email to access admin routes
    const ADMIN_EMAIL = 'admin@local';
    if (user && user.role === 'admin' && user.email === ADMIN_EMAIL) return next();
    return res.status(403).send('Forbidden - admin only');
  } catch (err) {
    console.error(err);
    return res.status(500).send('Server error');
  }
};
