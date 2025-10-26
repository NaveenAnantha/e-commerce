import { User } from '../models/User.js';
import { success, error, validationError } from '../utils/response.js';
import { body, validationResult } from 'express-validator';

// Validation rules
export const registerValidation = [
  body('name').trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('role').optional().isIn(['admin', 'manager']).withMessage('Role must be admin or manager')
];

export const loginValidation = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required')
];

// Register new admin user
export const register = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return validationError(res, errors.array());
    }

    const { name, email, password, role = 'admin' } = req.body;

    // Check if user already exists
    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      return error(res, 'User with this email already exists', 400);
    }

    // Create new user
    const userId = await User.create({ name, email, password, role });
    
    // Get created user (without password)
    const user = await User.findById(userId);
    
    return success(res, user, 'User registered successfully', 201);
  } catch (err) {
    console.error('Register error:', err);
    return error(res, 'Registration failed', 500);
  }
};

// Login admin user
export const login = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return validationError(res, errors.array());
    }

    const { email, password } = req.body;

    // Find user by email
    const user = await User.findByEmail(email);
    if (!user) {
      return error(res, 'Invalid credentials', 401);
    }

    // Validate password
    const isValidPassword = await User.validatePassword(password, user.password);
    if (!isValidPassword) {
      return error(res, 'Invalid credentials', 401);
    }

    // Generate JWT token
    const token = User.generateToken(user.id);

    // Return user data (without password) and token
    const userData = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      created_at: user.created_at
    };

    return success(res, {
      user: userData,
      token
    }, 'Login successful');
  } catch (err) {
    console.error('Login error:', err);
    return error(res, 'Login failed', 500);
  }
};

// Get all users (admin only)
export const getUsers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const { users, total } = await User.getAll(page, limit);

    return success(res, users, 'Users retrieved successfully', 200, {
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (err) {
    console.error('Get users error:', err);
    return error(res, 'Failed to retrieve users', 500);
  }
};

// Get user profile
export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return error(res, 'User not found', 404);
    }

    return success(res, user, 'Profile retrieved successfully');
  } catch (err) {
    console.error('Get profile error:', err);
    return error(res, 'Failed to retrieve profile', 500);
  }
};

// Update user profile
export const updateProfile = async (req, res) => {
  try {
    const { name, email } = req.body;
    const updateData = {};

    if (name) updateData.name = name;
    if (email) {
      // Check if email is already taken by another user
      const existingUser = await User.findByEmail(email);
      if (existingUser && existingUser.id !== req.user.id) {
        return error(res, 'Email already taken', 400);
      }
      updateData.email = email;
    }

    const updated = await User.update(req.user.id, updateData);
    if (!updated) {
      return error(res, 'Failed to update profile', 400);
    }

    const user = await User.findById(req.user.id);
    return success(res, user, 'Profile updated successfully');
  } catch (err) {
    console.error('Update profile error:', err);
    return error(res, 'Failed to update profile', 500);
  }
};

// Delete user (admin only)
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    // Prevent admin from deleting themselves
    if (parseInt(id) === req.user.id) {
      return error(res, 'Cannot delete your own account', 400);
    }

    const deleted = await User.delete(id);
    if (!deleted) {
      return error(res, 'User not found', 404);
    }

    return success(res, null, 'User deleted successfully');
  } catch (err) {
    console.error('Delete user error:', err);
    return error(res, 'Failed to delete user', 500);
  }
};


