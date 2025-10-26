import { Store } from '../models/Store.js';
import { Product } from '../models/Product.js';
import { success, error, validationError, paginatedResponse } from '../utils/response.js';
import { body, validationResult } from 'express-validator';

// Validation rules
export const storeValidation = [
  body('name').trim().isLength({ min: 2 }).withMessage('Store name must be at least 2 characters'),
  body('code').trim().isLength({ min: 3 }).withMessage('Store code must be at least 3 characters'),
  body('contact').optional().trim(),
  body('latitude').optional().isFloat({ min: -90, max: 90 }).withMessage('Invalid latitude'),
  body('longitude').optional().isFloat({ min: -180, max: 180 }).withMessage('Invalid longitude'),
  body('address').optional().trim()
];

export const nearbyStoresValidation = [
  body('lat').isFloat({ min: -90, max: 90 }).withMessage('Valid latitude is required'),
  body('lng').isFloat({ min: -180, max: 180 }).withMessage('Valid longitude is required')
];

// Create store
export const createStore = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return validationError(res, errors.array());
    }

    const { name, code, contact, latitude, longitude, address } = req.body;

    // Check if store code already exists
    const existingStore = await Store.findByCode(code);
    if (existingStore) {
      return error(res, 'Store with this code already exists', 400);
    }

    const storeId = await Store.create({
      name,
      code,
      contact,
      latitude,
      longitude,
      address
    });

    const store = await Store.findById(storeId);
    return success(res, store, 'Store created successfully', 201);
  } catch (err) {
    console.error('Create store error:', err);
    return error(res, 'Failed to create store', 500);
  }
};

// Get all stores
export const getStores = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const { stores, total } = await Store.getAll(page, limit);

    return paginatedResponse(res, stores, {
      page,
      limit,
      total
    }, 'Stores retrieved successfully');
  } catch (err) {
    console.error('Get stores error:', err);
    return error(res, 'Failed to retrieve stores', 500);
  }
};

// Get store by ID
export const getStoreById = async (req, res) => {
  try {
    const { id } = req.params;
    const store = await Store.findById(id);

    if (!store) {
      return error(res, 'Store not found', 404);
    }

    // Get store products
    const products = await Store.getProducts(id);
    store.products = products;

    return success(res, store, 'Store retrieved successfully');
  } catch (err) {
    console.error('Get store error:', err);
    return error(res, 'Failed to retrieve store', 500);
  }
};

// Get nearby stores
export const getNearbyStores = async (req, res) => {
  try {
    const lat = parseFloat(req.query.lat);
    const lng = parseFloat(req.query.lng);
    const radius = parseFloat(req.query.radius) || 5; // Default 5km radius

    if (isNaN(lat) || isNaN(lng)) {
      return error(res, 'Valid latitude and longitude are required', 400);
    }

    const stores = await Store.getNearby(lat, lng, radius);

    return success(res, stores, 'Nearby stores retrieved successfully');
  } catch (err) {
    console.error('Get nearby stores error:', err);
    return error(res, 'Failed to retrieve nearby stores', 500);
  }
};

// Update store
export const updateStore = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return validationError(res, errors.array());
    }

    const { id } = req.params;
    const { name, code, contact, latitude, longitude, address } = req.body;

    if (!(await Store.exists(id))) {
      return error(res, 'Store not found', 404);
    }

    // Check if code is being changed and already exists
    if (code) {
      const existingStore = await Store.findByCode(code);
      if (existingStore && existingStore.id !== parseInt(id)) {
        return error(res, 'Store with this code already exists', 400);
      }
    }

    const updateData = {};
    if (name) updateData.name = name;
    if (code) updateData.code = code;
    if (contact !== undefined) updateData.contact = contact;
    if (latitude !== undefined) updateData.latitude = latitude;
    if (longitude !== undefined) updateData.longitude = longitude;
    if (address !== undefined) updateData.address = address;

    const updated = await Store.update(id, updateData);
    if (!updated) {
      return error(res, 'Failed to update store', 400);
    }

    const store = await Store.findById(id);
    return success(res, store, 'Store updated successfully');
  } catch (err) {
    console.error('Update store error:', err);
    return error(res, 'Failed to update store', 500);
  }
};

// Delete store
export const deleteStore = async (req, res) => {
  try {
    const { id } = req.params;

    if (!(await Store.exists(id))) {
      return error(res, 'Store not found', 404);
    }

    const deleted = await Store.delete(id);
    if (!deleted) {
      return error(res, 'Failed to delete store', 400);
    }

    return success(res, null, 'Store deleted successfully');
  } catch (err) {
    console.error('Delete store error:', err);
    return error(res, 'Failed to delete store', 500);
  }
};

// Add product to store
export const addProductToStore = async (req, res) => {
  try {
    const { storeId, productId } = req.params;
    const { stockQuantity = 0 } = req.body;

    if (!(await Store.exists(storeId))) {
      return error(res, 'Store not found', 404);
    }

    if (!(await Product.exists(productId))) {
      return error(res, 'Product not found', 404);
    }

    const added = await Store.addProduct(storeId, productId, stockQuantity);
    if (!added) {
      return error(res, 'Failed to add product to store', 400);
    }

    return success(res, null, 'Product added to store successfully');
  } catch (err) {
    console.error('Add product to store error:', err);
    return error(res, 'Failed to add product to store', 500);
  }
};

// Remove product from store
export const removeProductFromStore = async (req, res) => {
  try {
    const { storeId, productId } = req.params;

    if (!(await Store.exists(storeId))) {
      return error(res, 'Store not found', 404);
    }

    if (!(await Product.exists(productId))) {
      return error(res, 'Product not found', 404);
    }

    const removed = await Store.removeProduct(storeId, productId);
    if (!removed) {
      return error(res, 'Product not found in store', 404);
    }

    return success(res, null, 'Product removed from store successfully');
  } catch (err) {
    console.error('Remove product from store error:', err);
    return error(res, 'Failed to remove product from store', 500);
  }
};

// Update product stock in store
export const updateProductStock = async (req, res) => {
  try {
    const { storeId, productId } = req.params;
    const { stockQuantity } = req.body;

    if (stockQuantity < 0) {
      return error(res, 'Stock quantity cannot be negative', 400);
    }

    if (!(await Store.exists(storeId))) {
      return error(res, 'Store not found', 404);
    }

    if (!(await Product.exists(productId))) {
      return error(res, 'Product not found', 404);
    }

    // Update stock quantity
    const updated = await Store.addProduct(storeId, productId, stockQuantity);
    if (!updated) {
      return error(res, 'Failed to update product stock', 400);
    }

    return success(res, null, 'Product stock updated successfully');
  } catch (err) {
    console.error('Update product stock error:', err);
    return error(res, 'Failed to update product stock', 500);
  }
};


