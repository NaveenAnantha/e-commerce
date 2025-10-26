import express from 'express';
import {
  register,
  login,
  getProfile,
  updateProfile,
  updateLocation,
  getAllCustomers,
  deleteCustomer,
  customerRegisterValidation,
  customerLoginValidation,
  updateLocationValidation
} from '../controllers/customerController.js';
import { authenticateCustomer, authenticateToken, requireAdmin } from '../middlewares/auth.js';

const router = express.Router();

// Public routes
router.post('/register', customerRegisterValidation, register);
router.post('/login', customerLoginValidation, login);

// Customer protected routes
router.use(authenticateCustomer); // All routes below require customer authentication

router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.put('/address', updateLocationValidation, updateLocation);

// Admin routes for customer management
router.get('/', authenticateToken, requireAdmin, getAllCustomers);
router.delete('/:id', authenticateToken, requireAdmin, deleteCustomer);

export default router;


