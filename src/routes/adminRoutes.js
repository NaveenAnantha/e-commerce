import express from 'express';
import {
  register,
  login,
  getUsers,
  getProfile,
  updateProfile,
  deleteUser,
  registerValidation,
  loginValidation
} from '../controllers/userController.js';
import { authenticateToken, requireAdmin } from '../middlewares/auth.js';

const router = express.Router();

// Public routes
router.post('/register', registerValidation, register);
router.post('/login', loginValidation, login);

// Protected routes
router.use(authenticateToken); // All routes below require authentication

router.get('/profile', getProfile);
router.put('/profile', updateProfile);

// Admin only routes
router.get('/users', requireAdmin, getUsers);
router.delete('/users/:id', requireAdmin, deleteUser);

export default router;


