import { Cart } from '../models/Cart.js';
import { Product } from '../models/Product.js';
import { success, error, validationError } from '../utils/response.js';
import { body, validationResult } from 'express-validator';

// Validation rules
export const addToCartValidation = [
  body('product_id').isInt({ min: 1 }).withMessage('Valid product ID is required'),
  body('quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1')
];

export const updateCartValidation = [
  body('quantity').isInt({ min: 0 }).withMessage('Quantity must be 0 or greater')
];

// Add item to cart
export const addToCart = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return validationError(res, errors.array());
    }

    const { product_id, quantity } = req.body;
    const customerId = req.customer.id;

    // Check if product exists
    const product = await Product.findById(product_id);
    if (!product) {
      return error(res, 'Product not found', 404);
    }

    // Check if product is active
    if (product.status !== 'active') {
      return error(res, 'Product is not available', 400);
    }

    // Add to cart
    const added = await Cart.addItem(customerId, product_id, quantity, product.price);
    if (!added) {
      return error(res, 'Failed to add item to cart', 400);
    }

    return success(res, null, 'Item added to cart successfully');
  } catch (err) {
    console.error('Add to cart error:', err);
    return error(res, 'Failed to add item to cart', 500);
  }
};

// Get cart items
export const getCart = async (req, res) => {
  try {
    const customerId = req.customer.id;
    const items = await Cart.getItems(customerId);
    const total = await Cart.getTotal(customerId);
    const itemCount = await Cart.getItemCount(customerId);

    return success(res, {
      items,
      total,
      itemCount
    }, 'Cart retrieved successfully');
  } catch (err) {
    console.error('Get cart error:', err);
    return error(res, 'Failed to retrieve cart', 500);
  }
};

// Update cart item quantity
export const updateCartItem = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return validationError(res, errors.array());
    }

    const { id } = req.params;
    const { quantity } = req.body;
    const customerId = req.customer.id;

    const updated = await Cart.updateItem(customerId, id, quantity);
    if (!updated) {
      return error(res, 'Cart item not found', 404);
    }

    return success(res, null, 'Cart item updated successfully');
  } catch (err) {
    console.error('Update cart item error:', err);
    return error(res, 'Failed to update cart item', 500);
  }
};

// Remove item from cart
export const removeFromCart = async (req, res) => {
  try {
    const { id } = req.params;
    const customerId = req.customer.id;

    const removed = await Cart.removeItem(customerId, id);
    if (!removed) {
      return error(res, 'Cart item not found', 404);
    }

    return success(res, null, 'Item removed from cart successfully');
  } catch (err) {
    console.error('Remove from cart error:', err);
    return error(res, 'Failed to remove item from cart', 500);
  }
};

// Clear cart
export const clearCart = async (req, res) => {
  try {
    const customerId = req.customer.id;

    const cleared = await Cart.clearCart(customerId);
    if (!cleared) {
      return error(res, 'Cart is already empty', 400);
    }

    return success(res, null, 'Cart cleared successfully');
  } catch (err) {
    console.error('Clear cart error:', err);
    return error(res, 'Failed to clear cart', 500);
  }
};

// Get cart summary
export const getCartSummary = async (req, res) => {
  try {
    const customerId = req.customer.id;
    const total = await Cart.getTotal(customerId);
    const itemCount = await Cart.getItemCount(customerId);

    return success(res, {
      total,
      itemCount
    }, 'Cart summary retrieved successfully');
  } catch (err) {
    console.error('Get cart summary error:', err);
    return error(res, 'Failed to retrieve cart summary', 500);
  }
};


