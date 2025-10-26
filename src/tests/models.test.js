import { User } from '../models/User.js';
import { Customer } from '../models/Customer.js';
import { Product } from '../models/Product.js';
import { Brand } from '../models/Brand.js';
import { Category } from '../models/Category.js';
import { Store } from '../models/Store.js';
import { Cart } from '../models/Cart.js';
import { Order } from '../models/Order.js';

describe('User Model', () => {
  test('should create user with hashed password', async () => {
    const userData = {
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123',
      role: 'admin'
    };

    const userId = await User.create(userData);
    expect(userId).toBeDefined();

    const user = await User.findById(userId);
    expect(user.email).toBe(userData.email);
    expect(user.password).not.toBe(userData.password); // Should be hashed
  });

  test('should validate password correctly', async () => {
    const userData = {
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123',
      role: 'admin'
    };

    const userId = await User.create(userData);
    const user = await User.findByEmail(userData.email);

    const isValid = await User.validatePassword('password123', user.password);
    expect(isValid).toBe(true);

    const isInvalid = await User.validatePassword('wrongpassword', user.password);
    expect(isInvalid).toBe(false);
  });

  test('should generate JWT token', () => {
    const token = User.generateToken(1);
    expect(token).toBeDefined();
    expect(typeof token).toBe('string');
  });
});

describe('Customer Model', () => {
  test('should create customer with location', async () => {
    const customerData = {
      name: 'Test Customer',
      email: 'customer@example.com',
      password: 'password123',
      latitude: 28.6139,
      longitude: 77.2090
    };

    const customerId = await Customer.create(customerData);
    expect(customerId).toBeDefined();

    const customer = await Customer.findById(customerId);
    expect(customer.email).toBe(customerData.email);
    expect(customer.latitude).toBe(customerData.latitude);
    expect(customer.longitude).toBe(customerData.longitude);
  });

  test('should update customer location', async () => {
    const customerData = {
      name: 'Test Customer',
      email: 'customer@example.com',
      password: 'password123',
      latitude: 28.6139,
      longitude: 77.2090
    };

    const customerId = await Customer.create(customerData);
    
    const newLat = 19.0760;
    const newLng = 72.8777;
    
    const updated = await Customer.updateLocation(customerId, newLat, newLng);
    expect(updated).toBe(true);

    const customer = await Customer.findById(customerId);
    expect(customer.latitude).toBe(newLat);
    expect(customer.longitude).toBe(newLng);
  });
});

describe('Product Model', () => {
  test('should create product with associations', async () => {
    // Create brand first
    const brandId = await Brand.create({ name: 'Test Brand', created_by: 1 });
    
    // Create category
    const categoryId = await Category.create({ name: 'Test Category' });

    const productData = {
      name: 'Test Product',
      sku: 'TEST-001',
      description: 'Test product description',
      price: 99.99,
      brand_id: brandId,
      status: 'active'
    };

    const productId = await Product.create(productData);
    expect(productId).toBeDefined();

    // Add category to product
    await Product.addCategory(productId, categoryId);

    const product = await Product.findById(productId);
    expect(product.name).toBe(productData.name);
    expect(product.brand_name).toBe('Test Brand');
    expect(product.categories).toHaveLength(1);
    expect(product.categories[0].name).toBe('Test Category');
  });

  test('should get products with filters', async () => {
    const filters = {
      search: 'Test',
      status: 'active'
    };

    const result = await Product.getAll(filters, 1, 10);
    expect(result.products).toBeDefined();
    expect(Array.isArray(result.products)).toBe(true);
    expect(result.total).toBeDefined();
  });
});

describe('Store Model', () => {
  test('should create store', async () => {
    const storeData = {
      name: 'Test Store',
      code: 'TS001',
      contact: '1234567890',
      latitude: 28.6139,
      longitude: 77.2090,
      address: 'Test Address'
    };

    const storeId = await Store.create(storeData);
    expect(storeId).toBeDefined();

    const store = await Store.findById(storeId);
    expect(store.name).toBe(storeData.name);
    expect(store.code).toBe(storeData.code);
  });

  test('should find nearby stores', async () => {
    // Create a test store
    const storeData = {
      name: 'Test Store',
      code: 'TS001',
      latitude: 28.6139,
      longitude: 77.2090,
      address: 'Test Address'
    };

    await Store.create(storeData);

    // Find nearby stores
    const nearbyStores = await Store.getNearby(28.6139, 77.2090, 5);
    expect(Array.isArray(nearbyStores)).toBe(true);
  });
});

describe('Cart Model', () => {
  test('should add item to cart', async () => {
    const customerId = 1;
    const productId = 1;
    const quantity = 2;
    const priceSnapshot = 99.99;

    const added = await Cart.addItem(customerId, productId, quantity, priceSnapshot);
    expect(added).toBe(true);

    const items = await Cart.getItems(customerId);
    expect(items).toHaveLength(1);
    expect(items[0].quantity).toBe(quantity);
  });

  test('should update cart item quantity', async () => {
    const customerId = 1;
    const productId = 1;
    const quantity = 2;
    const priceSnapshot = 99.99;

    // Add item first
    await Cart.addItem(customerId, productId, quantity, priceSnapshot);
    
    // Get the cart item ID
    const items = await Cart.getItems(customerId);
    const itemId = items[0].id;

    // Update quantity
    const updated = await Cart.updateItem(customerId, itemId, 5);
    expect(updated).toBe(true);

    const updatedItems = await Cart.getItems(customerId);
    expect(updatedItems[0].quantity).toBe(5);
  });

  test('should calculate cart total', async () => {
    const customerId = 1;
    const productId = 1;
    const quantity = 2;
    const priceSnapshot = 99.99;

    // Clear cart first
    await Cart.clearCart(customerId);

    // Add item
    await Cart.addItem(customerId, productId, quantity, priceSnapshot);

    const total = await Cart.getTotal(customerId);
    expect(total).toBe(quantity * priceSnapshot);
  });
});

describe('Order Model', () => {
  test('should create order', async () => {
    const orderData = {
      customer_id: 1,
      total_amount: 199.98,
      razorpay_order_id: 'order_test_123'
    };

    const orderId = await Order.create(orderData);
    expect(orderId).toBeDefined();

    const order = await Order.findById(orderId);
    expect(order.customer_id).toBe(orderData.customer_id);
    expect(order.total_amount).toBe(orderData.total_amount);
  });

  test('should add order items', async () => {
    const orderId = 1;
    const productId = 1;
    const quantity = 2;
    const priceSnapshot = 99.99;

    const itemId = await Order.addItem(orderId, productId, quantity, priceSnapshot);
    expect(itemId).toBeDefined();

    const order = await Order.findById(orderId);
    expect(order.items).toHaveLength(1);
    expect(order.items[0].quantity).toBe(quantity);
  });

  test('should update order status', async () => {
    const orderId = 1;
    const status = 'PAID';
    const paymentId = 'pay_test_123';

    const updated = await Order.updateStatus(orderId, status, paymentId);
    expect(updated).toBe(true);

    const order = await Order.findById(orderId);
    expect(order.status).toBe(status);
    expect(order.razorpay_payment_id).toBe(paymentId);
  });
});


