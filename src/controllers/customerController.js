import { Customer } from '../models/Customer.js';
import { success, error, validationError } from '../utils/response.js';
import { body, validationResult } from 'express-validator';

// Validation rules
export const customerRegisterValidation = [
  body('name').trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('latitude').optional().isFloat({ min: -90, max: 90 }).withMessage('Invalid latitude'),
  body('longitude').optional().isFloat({ min: -180, max: 180 }).withMessage('Invalid longitude')
];

export const customerLoginValidation = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required')
];

export const updateLocationValidation = [
  body('latitude').isFloat({ min: -90, max: 90 }).withMessage('Valid latitude is required'),
  body('longitude').isFloat({ min: -180, max: 180 }).withMessage('Valid longitude is required')
];

// Register new customer
export const register = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return validationError(res, errors.array());
    }

    const { name, email, password, latitude, longitude } = req.body;

    // Check if customer already exists
    const existingCustomer = await Customer.findByEmail(email);
    if (existingCustomer) {
      return error(res, 'Customer with this email already exists', 400);
    }

    // Create new customer
    const customerId = await Customer.create({ name, email, password, latitude, longitude });
    
    // Get created customer (without password)
    const customer = await Customer.findById(customerId);
    
    return success(res, customer, 'Customer registered successfully', 201);
  } catch (err) {
    console.error('Customer register error:', err);
    return error(res, 'Registration failed', 500);
  }
};

// Login customer
export const login = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return validationError(res, errors.array());
    }

    const { email, password } = req.body;

    // Find customer by email
    const customer = await Customer.findByEmail(email);
    if (!customer) {
      return error(res, 'Invalid credentials', 401);
    }

    // Validate password
    const isValidPassword = await Customer.validatePassword(password, customer.password);
    if (!isValidPassword) {
      return error(res, 'Invalid credentials', 401);
    }

    // Generate JWT token
    const token = Customer.generateToken(customer.id);

    // Return customer data (without password) and token
    const customerData = {
      id: customer.id,
      name: customer.name,
      email: customer.email,
      latitude: customer.latitude,
      longitude: customer.longitude,
      created_at: customer.created_at
    };

    return success(res, {
      customer: customerData,
      token
    }, 'Login successful');
  } catch (err) {
    console.error('Customer login error:', err);
    return error(res, 'Login failed', 500);
  }
};

// Get customer profile
export const getProfile = async (req, res) => {
  try {
    const customer = await Customer.findById(req.customer.id);
    if (!customer) {
      return error(res, 'Customer not found', 404);
    }

    return success(res, customer, 'Profile retrieved successfully');
  } catch (err) {
    console.error('Get customer profile error:', err);
    return error(res, 'Failed to retrieve profile', 500);
  }
};

// Update customer location
export const updateLocation = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return validationError(res, errors.array());
    }

    const { latitude, longitude } = req.body;

    const updated = await Customer.updateLocation(req.customer.id, latitude, longitude);
    if (!updated) {
      return error(res, 'Failed to update location', 400);
    }

    const customer = await Customer.findById(req.customer.id);
    return success(res, customer, 'Location updated successfully');
  } catch (err) {
    console.error('Update location error:', err);
    return error(res, 'Failed to update location', 500);
  }
};

// Update customer profile
export const updateProfile = async (req, res) => {
  try {
    const { name, email } = req.body;
    const updateData = {};

    if (name) updateData.name = name;
    if (email) {
      // Check if email is already taken by another customer
      const existingCustomer = await Customer.findByEmail(email);
      if (existingCustomer && existingCustomer.id !== req.customer.id) {
        return error(res, 'Email already taken', 400);
      }
      updateData.email = email;
    }

    const updated = await Customer.update(req.customer.id, updateData);
    if (!updated) {
      return error(res, 'Failed to update profile', 400);
    }

    const customer = await Customer.findById(req.customer.id);
    return success(res, customer, 'Profile updated successfully');
  } catch (err) {
    console.error('Update customer profile error:', err);
    return error(res, 'Failed to update profile', 500);
  }
};

// Get all customers (admin only)
export const getAllCustomers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const { customers, total } = await Customer.getAll(page, limit);

    return success(res, customers, 'Customers retrieved successfully', 200, {
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (err) {
    console.error('Get customers error:', err);
    return error(res, 'Failed to retrieve customers', 500);
  }
};

// Delete customer (admin only)
export const deleteCustomer = async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await Customer.delete(id);
    if (!deleted) {
      return error(res, 'Customer not found', 404);
    }

    return success(res, null, 'Customer deleted successfully');
  } catch (err) {
    console.error('Delete customer error:', err);
    return error(res, 'Failed to delete customer', 500);
  }
};


