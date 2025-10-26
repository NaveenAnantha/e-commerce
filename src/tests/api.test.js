import request from 'supertest';
import app from '../../server.js';

describe('Health Check', () => {
  test('GET /health should return 200', async () => {
    const response = await request(app)
      .get('/health')
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe('E-Commerce API is running');
    expect(response.body.environment).toBe('test');
  });
});

describe('Public Routes', () => {
  test('GET /api/products should return products', async () => {
    const response = await request(app)
      .get('/api/products')
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(Array.isArray(response.body.data)).toBe(true);
  });

  test('GET /api/brands should return brands', async () => {
    const response = await request(app)
      .get('/api/brands')
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(Array.isArray(response.body.data)).toBe(true);
  });

  test('GET /api/categories should return categories', async () => {
    const response = await request(app)
      .get('/api/categories')
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(Array.isArray(response.body.data)).toBe(true);
  });

  test('GET /api/stores should return stores', async () => {
    const response = await request(app)
      .get('/api/stores')
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(Array.isArray(response.body.data)).toBe(true);
  });
});

describe('Admin Authentication', () => {
  test('POST /api/admin/register should create admin user', async () => {
    const adminData = {
      name: 'Test Admin',
      email: 'admin@test.com',
      password: 'password123',
      role: 'admin'
    };

    const response = await request(app)
      .post('/api/admin/register')
      .send(adminData)
      .expect(201);

    expect(response.body.success).toBe(true);
    expect(response.body.data.email).toBe(adminData.email);
    expect(response.body.data.name).toBe(adminData.name);
  });

  test('POST /api/admin/login should authenticate admin', async () => {
    // First register an admin
    const adminData = {
      name: 'Test Admin',
      email: 'admin@test.com',
      password: 'password123',
      role: 'admin'
    };

    await request(app)
      .post('/api/admin/register')
      .send(adminData);

    // Then login
    const loginData = {
      email: 'admin@test.com',
      password: 'password123'
    };

    const response = await request(app)
      .post('/api/admin/login')
      .send(loginData)
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.data.token).toBeDefined();
    expect(response.body.data.user.email).toBe(adminData.email);
  });

  test('GET /api/admin/users should require authentication', async () => {
    await request(app)
      .get('/api/admin/users')
      .expect(401);
  });
});

describe('Customer Authentication', () => {
  test('POST /api/customers/register should create customer', async () => {
    const customerData = {
      name: 'Test Customer',
      email: 'customer@test.com',
      password: 'password123',
      latitude: 28.6139,
      longitude: 77.2090
    };

    const response = await request(app)
      .post('/api/customers/register')
      .send(customerData)
      .expect(201);

    expect(response.body.success).toBe(true);
    expect(response.body.data.email).toBe(customerData.email);
    expect(response.body.data.name).toBe(customerData.name);
  });

  test('POST /api/customers/login should authenticate customer', async () => {
    // First register a customer
    const customerData = {
      name: 'Test Customer',
      email: 'customer@test.com',
      password: 'password123',
      latitude: 28.6139,
      longitude: 77.2090
    };

    await request(app)
      .post('/api/customers/register')
      .send(customerData);

    // Then login
    const loginData = {
      email: 'customer@test.com',
      password: 'password123'
    };

    const response = await request(app)
      .post('/api/customers/login')
      .send(loginData)
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.data.token).toBeDefined();
    expect(response.body.data.customer.email).toBe(customerData.email);
  });

  test('GET /api/customers/profile should require authentication', async () => {
    await request(app)
      .get('/api/customers/profile')
      .expect(401);
  });
});

describe('Contact Form', () => {
  test('POST /api/notifications/contact should submit contact form', async () => {
    const contactData = {
      name: 'Test User',
      email: 'test@example.com',
      message: 'This is a test message for the contact form.'
    };

    const response = await request(app)
      .post('/api/notifications/contact')
      .send(contactData)
      .expect(201);

    expect(response.body.success).toBe(true);
    expect(response.body.data.messageId).toBeDefined();
  });

  test('POST /api/notifications/contact should validate required fields', async () => {
    const invalidData = {
      name: 'T',
      email: 'invalid-email',
      message: 'Short'
    };

    await request(app)
      .post('/api/notifications/contact')
      .send(invalidData)
      .expect(400);
  });
});

describe('Error Handling', () => {
  test('GET /nonexistent-route should return 404', async () => {
    const response = await request(app)
      .get('/nonexistent-route')
      .expect(404);

    expect(response.body.success).toBe(false);
    expect(response.body.message).toContain('not found');
  });
});


