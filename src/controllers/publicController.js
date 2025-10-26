import { Product } from '../models/Product.js';
import { Brand } from '../models/Brand.js';
import { Category } from '../models/Category.js';
import { Store } from '../models/Store.js';
import { success, error, paginatedResponse } from '../utils/response.js';

// Public product listing with filters and pagination
export const getPublicProducts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    
    const filters = {
      search: req.query.search,
      category: req.query.category,
      brand: req.query.brand,
      minPrice: req.query.minPrice,
      maxPrice: req.query.maxPrice
    };

    const { products, total } = await Product.getPublicProducts(filters, page, limit);

    return paginatedResponse(res, products, {
      page,
      limit,
      total
    }, 'Products retrieved successfully');
  } catch (err) {
    console.error('Get public products error:', err);
    return error(res, 'Failed to retrieve products', 500);
  }
};

// Get single product details (public)
export const getPublicProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findById(id);

    if (!product) {
      return error(res, 'Product not found', 404);
    }

    // Only show active products to public
    if (product.status !== 'active') {
      return error(res, 'Product not available', 404);
    }

    return success(res, product, 'Product retrieved successfully');
  } catch (err) {
    console.error('Get public product error:', err);
    return error(res, 'Failed to retrieve product', 500);
  }
};

// Get all brands (public)
export const getPublicBrands = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50; // More brands for public

    const { brands, total } = await Brand.getAll(page, limit);

    return paginatedResponse(res, brands, {
      page,
      limit,
      total
    }, 'Brands retrieved successfully');
  } catch (err) {
    console.error('Get public brands error:', err);
    return error(res, 'Failed to retrieve brands', 500);
  }
};

// Get all categories (public)
export const getPublicCategories = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50; // More categories for public

    const { categories, total } = await Category.getAll(page, limit);

    return paginatedResponse(res, categories, {
      page,
      limit,
      total
    }, 'Categories retrieved successfully');
  } catch (err) {
    console.error('Get public categories error:', err);
    return error(res, 'Failed to retrieve categories', 500);
  }
};

// Get all stores (public)
export const getPublicStores = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;

    const { stores, total } = await Store.getAll(page, limit);

    return paginatedResponse(res, stores, {
      page,
      limit,
      total
    }, 'Stores retrieved successfully');
  } catch (err) {
    console.error('Get public stores error:', err);
    return error(res, 'Failed to retrieve stores', 500);
  }
};

// Get nearby stores (public)
export const getPublicNearbyStores = async (req, res) => {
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
    console.error('Get public nearby stores error:', err);
    return error(res, 'Failed to retrieve nearby stores', 500);
  }
};

// Get store details (public)
export const getPublicStoreById = async (req, res) => {
  try {
    const { id } = req.params;
    const store = await Store.findById(id);

    if (!store) {
      return error(res, 'Store not found', 404);
    }

    // Get store products
    const products = await Store.getProducts(id);

    return success(res, {
      ...store,
      products
    }, 'Store retrieved successfully');
  } catch (err) {
    console.error('Get public store error:', err);
    return error(res, 'Failed to retrieve store', 500);
  }
};

// Search products (public)
export const searchProducts = async (req, res) => {
  try {
    const { q } = req.query;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    if (!q || q.trim().length < 2) {
      return error(res, 'Search query must be at least 2 characters', 400);
    }

    const filters = {
      search: q.trim(),
      category: req.query.category,
      brand: req.query.brand,
      minPrice: req.query.minPrice,
      maxPrice: req.query.maxPrice
    };

    const { products, total } = await Product.getPublicProducts(filters, page, limit);

    return paginatedResponse(res, products, {
      page,
      limit,
      total
    }, `Search results for "${q}"`);
  } catch (err) {
    console.error('Search products error:', err);
    return error(res, 'Failed to search products', 500);
  }
};

// Get featured products (public)
export const getFeaturedProducts = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 8;

    // Get latest active products as featured
    const { products } = await Product.getPublicProducts({}, 1, limit);

    return success(res, products, 'Featured products retrieved successfully');
  } catch (err) {
    console.error('Get featured products error:', err);
    return error(res, 'Failed to retrieve featured products', 500);
  }
};

// Get products by category (public)
export const getProductsByCategory = async (req, res) => {
  try {
    const { categoryId } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    // Verify category exists
    const category = await Category.findById(categoryId);
    if (!category) {
      return error(res, 'Category not found', 404);
    }

    const filters = {
      category: categoryId,
      search: req.query.search,
      brand: req.query.brand,
      minPrice: req.query.minPrice,
      maxPrice: req.query.maxPrice
    };

    const { products, total } = await Product.getPublicProducts(filters, page, limit);

    return paginatedResponse(res, {
      category,
      products
    }, {
      page,
      limit,
      total
    }, `Products in category "${category.name}"`);
  } catch (err) {
    console.error('Get products by category error:', err);
    return error(res, 'Failed to retrieve products by category', 500);
  }
};

// Get products by brand (public)
export const getProductsByBrand = async (req, res) => {
  try {
    const { brandId } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    // Verify brand exists
    const brand = await Brand.findById(brandId);
    if (!brand) {
      return error(res, 'Brand not found', 404);
    }

    const filters = {
      brand: brandId,
      search: req.query.search,
      category: req.query.category,
      minPrice: req.query.minPrice,
      maxPrice: req.query.maxPrice
    };

    const { products, total } = await Product.getPublicProducts(filters, page, limit);

    return paginatedResponse(res, {
      brand,
      products
    }, {
      page,
      limit,
      total
    }, `Products by brand "${brand.name}"`);
  } catch (err) {
    console.error('Get products by brand error:', err);
    return error(res, 'Failed to retrieve products by brand', 500);
  }
};


