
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
    
import express from "express";
import { homePage } from "../controllers/homeController.js";
const router = express.Router();
router.get("/", homePage);

import { loginPage, registerPage, forgotPasswordPage, dashboardPage, loginUser, registerUser, logoutUser, dashboardStats, redirectByRole, getUserProfile, updateUserProfile, updateUserPassword } from "../controllers/authController.js";
import { getEquipmentList, adminDashboardPage } from "../controllers/dashboardController.js";
import { equipmentPage, apiEquipmentList } from "../controllers/equipmentController.js";
import { getEquipmentById } from "../controllers/equipmentController.js";
import { bookingPage, apiGetBookings, createBooking, approveBooking, restoreBooking, archiveBooking } from "../controllers/bookingController.js";
import { monitoringPage } from "../controllers/monitoringController.js";
import { reportsPage } from "../controllers/reportsController.js";
import { settingsPage } from "../controllers/settingsController.js";
import { saveTheme } from "../controllers/settingsController.js";
import { manageEquipmentPage, manageBookingsPage, usersPage, adminReportsPage, adminSettingsPage, getUsers, createUser, deleteUser, updateEquipment, deleteEquipment, archiveUser, restoreUser } from "../controllers/adminController.js";
import { isAuthenticated, isAdmin } from "../controllers/authMiddleware.js";
import { createEquipment, exportReport, adminHealth } from "../controllers/adminController.js";
import multer from 'multer';

// configure multer storage to public/uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'public/uploads');
  },
  filename: function (req, file, cb) {
    const ext = file.originalname.split('.').pop();
    const name = `${Date.now()}-${Math.random().toString(36).slice(2,8)}.${ext}`;
    cb(null, name);
  }
});
const upload = multer({ storage });

router.get("/login", loginPage);
router.post("/login", loginUser);
router.get("/register", registerPage);
router.post("/register", registerUser);
router.get("/forgot-password", forgotPasswordPage);
router.get("/dashboard", dashboardPage);
router.get("/api/dashboard/stats", dashboardStats);
// user profile APIs
router.get('/api/user/profile', isAuthenticated, getUserProfile);
router.put('/api/user/profile', isAuthenticated, updateUserProfile);
router.put('/api/user/password', isAuthenticated, updateUserPassword);
// user-facing pages
router.get('/equipment', isAuthenticated, equipmentPage);
router.get('/rental-booking', isAuthenticated, bookingPage);
router.get('/monitoring', isAuthenticated, monitoringPage);
router.get('/reports', isAuthenticated, reportsPage);
router.get('/settings', isAuthenticated, settingsPage);
router.post('/api/user/theme', isAuthenticated, saveTheme);

// APIs
router.get('/api/equipment', apiEquipmentList);
router.get('/api/equipment/:id', getEquipmentById);
router.get('/api/bookings', apiGetBookings);
router.post('/api/bookings', isAuthenticated, createBooking);
router.post('/admin/api/bookings/:id/approve', isAdmin, approveBooking);

// admin
router.get('/admin/dashboard', isAdmin, adminDashboardPage);
router.get('/admin/manage-equipment', isAdmin, manageEquipmentPage);
router.get('/admin/manage-bookings', isAdmin, manageBookingsPage);
router.get('/admin/users', isAdmin, usersPage);
router.get('/admin/reports', isAdmin, adminReportsPage);
router.get('/admin/settings', isAdmin, adminSettingsPage);
// admin APIs
router.get('/admin/api/health', isAdmin, adminHealth);
router.post('/admin/api/equipment', isAdmin, createEquipment);
router.get('/admin/export/report', isAdmin, exportReport);
router.post('/admin/api/bookings/:id/archive', isAdmin, archiveBooking);
router.post('/admin/api/bookings/:id/restore', isAdmin, restoreBooking);

// user listing for admin (admin UI calls /api/users)
router.get('/api/users', isAdmin, getUsers);
// admin create/delete/archive/restore user
router.post('/admin/api/users', isAdmin, createUser);
router.delete('/admin/api/users/:id', isAdmin, deleteUser);
router.post('/admin/api/users/:id/archive', isAdmin, archiveUser);
router.post('/admin/api/users/:id/restore', isAdmin, restoreUser);

// Equipment upload-aware endpoints
router.post('/admin/api/equipment', isAdmin, upload.single('imageFile'), createEquipment);
router.put('/admin/api/equipment/:id', isAdmin, upload.single('imageFile'), updateEquipment);
router.delete('/admin/api/equipment/:id', isAdmin, deleteEquipment);

router.get('/home', redirectByRole);
router.get("/logout", logoutUser);

export default router;
