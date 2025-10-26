import { Product } from '../models/Product.js';
import { Brand } from '../models/Brand.js';
import { Category } from '../models/Category.js';
import { success, error, validationError, paginatedResponse } from '../utils/response.js';
import { body, validationResult } from 'express-validator';

// Validation rules
export const productValidation = [
  body('name').trim().isLength({ min: 2 }).withMessage('Product name must be at least 2 characters'),
  body('sku').trim().isLength({ min: 3 }).withMessage('SKU must be at least 3 characters'),
  body('description').optional().trim(),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('brand_id').optional().isInt({ min: 1 }).withMessage('Brand ID must be a positive integer'),
  body('status').optional().isIn(['active', 'inactive']).withMessage('Status must be active or inactive'),
  body('image_url').optional().isURL().withMessage('Image URL must be valid')
];

export const brandValidation = [
  body('name').trim().isLength({ min: 2 }).withMessage('Brand name must be at least 2 characters')
];

export const categoryValidation = [
  body('name').trim().isLength({ min: 2 }).withMessage('Category name must be at least 2 characters')
];

// Product Controllers
export const createProduct = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return validationError(res, errors.array());
    }

    const { name, sku, description, price, brand_id, status, image_url, categories } = req.body;

    // Check if SKU already exists
    const existingProduct = await Product.findBySku(sku);
    if (existingProduct) {
      return error(res, 'Product with this SKU already exists', 400);
    }

    // Validate brand if provided
    if (brand_id && !(await Brand.exists(brand_id))) {
      return error(res, 'Brand not found', 400);
    }

    // Create product
    const productId = await Product.create({
      name,
      sku,
      description,
      price,
      brand_id,
      status,
      image_url
    });

    // Add categories if provided
    if (categories && Array.isArray(categories)) {
      for (const categoryId of categories) {
        if (await Category.exists(categoryId)) {
          await Product.addCategory(productId, categoryId);
        }
      }
    }

    const product = await Product.findById(productId);
    return success(res, product, 'Product created successfully', 201);
  } catch (err) {
    console.error('Create product error:', err);
    return error(res, 'Failed to create product', 500);
  }
};

export const getProducts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const filters = {
      search: req.query.search,
      category: req.query.category,
      brand: req.query.brand,
      status: req.query.status,
      minPrice: req.query.minPrice,
      maxPrice: req.query.maxPrice
    };

    const { products, total } = await Product.getAll(filters, page, limit);

    return paginatedResponse(res, products, {
      page,
      limit,
      total
    }, 'Products retrieved successfully');
  } catch (err) {
    console.error('Get products error:', err);
    return error(res, 'Failed to retrieve products', 500);
  }
};

export const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findById(id);

    if (!product) {
      return error(res, 'Product not found', 404);
    }

    return success(res, product, 'Product retrieved successfully');
  } catch (err) {
    console.error('Get product error:', err);
    return error(res, 'Failed to retrieve product', 500);
  }
};

export const updateProduct = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return validationError(res, errors.array());
    }

    const { id } = req.params;
    const { name, sku, description, price, brand_id, status, image_url, categories } = req.body;

    // Check if product exists
    if (!(await Product.exists(id))) {
      return error(res, 'Product not found', 404);
    }

    // Check if SKU is being changed and already exists
    if (sku) {
      const existingProduct = await Product.findBySku(sku);
      if (existingProduct && existingProduct.id !== parseInt(id)) {
        return error(res, 'Product with this SKU already exists', 400);
      }
    }

    // Validate brand if provided
    if (brand_id && !(await Brand.exists(brand_id))) {
      return error(res, 'Brand not found', 400);
    }

    // Update product
    const updateData = {};
    if (name) updateData.name = name;
    if (sku) updateData.sku = sku;
    if (description !== undefined) updateData.description = description;
    if (price) updateData.price = price;
    if (brand_id !== undefined) updateData.brand_id = brand_id;
    if (status) updateData.status = status;
    if (image_url !== undefined) updateData.image_url = image_url;

    const updated = await Product.update(id, updateData);

    if (!updated) {
      return error(res, 'Failed to update product', 400);
    }

    // Update categories if provided
    if (categories && Array.isArray(categories)) {
      // Remove existing categories
      const currentProduct = await Product.findById(id);
      for (const category of currentProduct.categories) {
        await Product.removeCategory(id, category.id);
      }

      // Add new categories
      for (const categoryId of categories) {
        if (await Category.exists(categoryId)) {
          await Product.addCategory(id, categoryId);
        }
      }
    }

    const product = await Product.findById(id);
    return success(res, product, 'Product updated successfully');
  } catch (err) {
    console.error('Update product error:', err);
    return error(res, 'Failed to update product', 500);
  }
};

export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    if (!(await Product.exists(id))) {
      return error(res, 'Product not found', 404);
    }

    const deleted = await Product.delete(id);
    if (!deleted) {
      return error(res, 'Failed to delete product', 400);
    }

    return success(res, null, 'Product deleted successfully');
  } catch (err) {
    console.error('Delete product error:', err);
    return error(res, 'Failed to delete product', 500);
  }
};

// Brand Controllers
export const createBrand = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return validationError(res, errors.array());
    }

    const { name } = req.body;
    const brandId = await Brand.create({ name, created_by: req.user.id });

    const brand = await Brand.findById(brandId);
    return success(res, brand, 'Brand created successfully', 201);
  } catch (err) {
    console.error('Create brand error:', err);
    return error(res, 'Failed to create brand', 500);
  }
};

export const getBrands = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const { brands, total } = await Brand.getAll(page, limit);

    return paginatedResponse(res, brands, {
      page,
      limit,
      total
    }, 'Brands retrieved successfully');
  } catch (err) {
    console.error('Get brands error:', err);
    return error(res, 'Failed to retrieve brands', 500);
  }
};

export const getBrandById = async (req, res) => {
  try {
    const { id } = req.params;
    const brand = await Brand.findById(id);

    if (!brand) {
      return error(res, 'Brand not found', 404);
    }

    return success(res, brand, 'Brand retrieved successfully');
  } catch (err) {
    console.error('Get brand error:', err);
    return error(res, 'Failed to retrieve brand', 500);
  }
};

export const updateBrand = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return validationError(res, errors.array());
    }

    const { id } = req.params;
    const { name } = req.body;

    if (!(await Brand.exists(id))) {
      return error(res, 'Brand not found', 404);
    }

    const updated = await Brand.update(id, { name });
    if (!updated) {
      return error(res, 'Failed to update brand', 400);
    }

    const brand = await Brand.findById(id);
    return success(res, brand, 'Brand updated successfully');
  } catch (err) {
    console.error('Update brand error:', err);
    return error(res, 'Failed to update brand', 500);
  }
};

export const deleteBrand = async (req, res) => {
  try {
    const { id } = req.params;

    if (!(await Brand.exists(id))) {
      return error(res, 'Brand not found', 404);
    }

    const deleted = await Brand.delete(id);
    if (!deleted) {
      return error(res, 'Failed to delete brand', 400);
    }

    return success(res, null, 'Brand deleted successfully');
  } catch (err) {
    console.error('Delete brand error:', err);
    return error(res, 'Failed to delete brand', 500);
  }
};

// Category Controllers
export const createCategory = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return validationError(res, errors.array());
    }

    const { name } = req.body;
    const categoryId = await Category.create({ name });

    const category = await Category.findById(categoryId);
    return success(res, category, 'Category created successfully', 201);
  } catch (err) {
    console.error('Create category error:', err);
    return error(res, 'Failed to create category', 500);
  }
};

export const getCategories = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const { categories, total } = await Category.getAll(page, limit);

    return paginatedResponse(res, categories, {
      page,
      limit,
      total
    }, 'Categories retrieved successfully');
  } catch (err) {
    console.error('Get categories error:', err);
    return error(res, 'Failed to retrieve categories', 500);
  }
};

export const getCategoryById = async (req, res) => {
  try {
    const { id } = req.params;
    const category = await Category.findById(id);

    if (!category) {
      return error(res, 'Category not found', 404);
    }

    return success(res, category, 'Category retrieved successfully');
  } catch (err) {
    console.error('Get category error:', err);
    return error(res, 'Failed to retrieve category', 500);
  }
};

export const updateCategory = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return validationError(res, errors.array());
    }

    const { id } = req.params;
    const { name } = req.body;

    if (!(await Category.exists(id))) {
      return error(res, 'Category not found', 404);
    }

    const updated = await Category.update(id, { name });
    if (!updated) {
      return error(res, 'Failed to update category', 400);
    }

    const category = await Category.findById(id);
    return success(res, category, 'Category updated successfully');
  } catch (err) {
    console.error('Update category error:', err);
    return error(res, 'Failed to update category', 500);
  }
};

export const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    if (!(await Category.exists(id))) {
      return error(res, 'Category not found', 404);
    }

    const deleted = await Category.delete(id);
    if (!deleted) {
      return error(res, 'Failed to delete category', 400);
    }

    return success(res, null, 'Category deleted successfully');
  } catch (err) {
    console.error('Delete category error:', err);
    return error(res, 'Failed to delete category', 500);
  }
};


