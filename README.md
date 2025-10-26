# E-Commerce REST API Documentation

A production-grade E-Commerce REST API built with Node.js, Express, MySQL2, JWT, bcrypt, Razorpay, and more.

## 🚀 Features

- **User Management**: Admin authentication and management
- **Customer Management**: Customer registration, login, and profile management
- **Product Management**: CRUD operations for products, brands, and categories
- **Store Management**: Store CRUD with nearby store functionality using Haversine formula
- **Shopping Cart**: Add, update, remove items from cart
- **Order Management**: Create orders, track status, and manage order lifecycle
- **Payment Integration**: Razorpay integration with webhook support
- **Notifications**: Email notifications and in-app notifications
- **Contact Form**: Contact form with email functionality
- **Public API**: Public product listing with filters and pagination

## 📋 Prerequisites

- Node.js (v18 or higher)
- MySQL (v8.0 or higher)
- npm or yarn

## 🛠️ Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd e-commerce
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   ```bash
   cp .env.example .env
   ```
   
   Update the `.env` file with your configuration:
   ```env
   # Database Configuration
   DB_HOST=localhost
   DB_USER=root
   DB_PASS=your_password
   DB_NAME=ecommerce_db

   # JWT Configuration
   JWT_SECRET=your-super-secret-jwt-key
   JWT_EXPIRE=7d

   # Server Configuration
   PORT=3000
   NODE_ENV=development

   # Razorpay Configuration
   RAZORPAY_KEY_ID=your-razorpay-key-id
   RAZORPAY_KEY_SECRET=your-razorpay-key-secret

   # Email Configuration
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=your-email@gmail.com
   SMTP_PASS=your-app-password
   ADMIN_EMAIL=admin@ecommerce.com
   ```

4. **Database Setup**
   ```bash
   # Create MySQL database
   mysql -u root -p
   CREATE DATABASE ecommerce_db;
   ```

5. **Start the server**
   ```bash
   # Development
   npm run dev

   # Production
   npm start
   ```

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests in watch mode
npm run test:watch
```

## 📚 API Endpoints

### Base URL
```
http://localhost:3000/api
```

### Authentication
All protected routes require a Bearer token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

---

## 🔐 Admin Authentication

### Register Admin
```http
POST /api/admin/register
Content-Type: application/json

{
  "name": "Admin User",
  "email": "admin@example.com",
  "password": "password123",
  "role": "admin"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "name": "Admin User",
    "email": "admin@example.com",
    "role": "admin",
    "created_at": "2024-01-01T00:00:00.000Z"
  }
}
```

### Login Admin
```http
POST /api/admin/login
Content-Type: application/json

{
  "email": "admin@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": 1,
      "name": "Admin User",
      "email": "admin@example.com",
      "role": "admin"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### Get All Users (Admin Only)
```http
GET /api/admin/users?page=1&limit=10
Authorization: Bearer <admin-token>
```

---

## 👥 Customer Authentication

### Register Customer
```http
POST /api/customers/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "latitude": 28.6139,
  "longitude": 77.2090
}
```

### Login Customer
```http
POST /api/customers/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

### Update Location
```http
PUT /api/customers/address
Authorization: Bearer <customer-token>
Content-Type: application/json

{
  "latitude": 19.0760,
  "longitude": 72.8777
}
```

---

## 🛍️ Product Management (Admin Only)

### Create Product
```http
POST /api/products/products
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "name": "iPhone 15",
  "sku": "IPH15-128",
  "description": "Latest iPhone with advanced features",
  "price": 79999,
  "brand_id": 1,
  "status": "active",
  "image_url": "https://example.com/iphone15.jpg",
  "categories": [1, 2]
}
```

### Get Products
```http
GET /api/products/products?page=1&limit=10&search=iPhone&category=1&brand=1&minPrice=1000&maxPrice=100000
Authorization: Bearer <admin-token>
```

### Update Product
```http
PUT /api/products/products/1
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "name": "iPhone 15 Pro",
  "price": 89999,
  "status": "active"
}
```

### Delete Product
```http
DELETE /api/products/products/1
Authorization: Bearer <admin-token>
```

---

## 🏪 Store Management (Admin Only)

### Create Store
```http
POST /api/stores
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "name": "Main Store",
  "code": "MS001",
  "contact": "9876543210",
  "latitude": 28.6139,
  "longitude": 77.2090,
  "address": "123 Main Street, Delhi"
}
```

### Get Nearby Stores
```http
GET /api/stores/nearby?lat=28.6139&lng=77.2090&radius=5
Authorization: Bearer <admin-token>
```

### Add Product to Store
```http
POST /api/stores/1/products/1
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "stockQuantity": 50
}
```

---

## 🛒 Shopping Cart

### Add to Cart
```http
POST /api/cart/add
Authorization: Bearer <customer-token>
Content-Type: application/json

{
  "product_id": 1,
  "quantity": 2
}
```

### Get Cart
```http
GET /api/cart
Authorization: Bearer <customer-token>
```

**Response:**
```json
{
  "success": true,
  "message": "Cart retrieved successfully",
  "data": {
    "items": [
      {
        "id": 1,
        "product_id": 1,
        "quantity": 2,
        "price_snapshot": 79999,
        "name": "iPhone 15",
        "sku": "IPH15-128",
        "image_url": "https://example.com/iphone15.jpg",
        "brand_name": "Apple"
      }
    ],
    "total": 159998,
    "itemCount": 2
  }
}
```

### Update Cart Item
```http
PUT /api/cart/items/1
Authorization: Bearer <customer-token>
Content-Type: application/json

{
  "quantity": 3
}
```

### Remove from Cart
```http
DELETE /api/cart/items/1
Authorization: Bearer <customer-token>
```

### Clear Cart
```http
DELETE /api/cart/clear
Authorization: Bearer <customer-token>
```

---

## 📦 Order Management

### Create Order
```http
POST /api/orders
Authorization: Bearer <customer-token>
Content-Type: application/json

{
  "items": [
    {
      "product_id": 1,
      "quantity": 2
    }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "message": "Order created successfully",
  "data": {
    "order": {
      "id": 1,
      "customer_id": 1,
      "total_amount": 159998,
      "status": "CREATED",
      "razorpay_order_id": "order_1234567890",
      "created_at": "2024-01-01T00:00:00.000Z",
      "items": [...]
    },
    "razorpay_order": {
      "id": "order_1234567890",
      "amount": 15999800,
      "currency": "INR",
      "receipt": "order_1234567890",
      "status": "created"
    }
  }
}
```

### Get Customer Orders
```http
GET /api/orders/my-orders?page=1&limit=10
Authorization: Bearer <customer-token>
```

### Get Order by ID
```http
GET /api/orders/1
Authorization: Bearer <customer-token>
```

### Cancel Order
```http
PUT /api/orders/1/cancel
Authorization: Bearer <customer-token>
```

---

## 💳 Payment Integration

### Verify Payment
```http
POST /api/payment/verify
Authorization: Bearer <customer-token>
Content-Type: application/json

{
  "razorpay_order_id": "order_1234567890",
  "razorpay_payment_id": "pay_1234567890",
  "razorpay_signature": "signature_hash"
}
```

### Payment Webhook (Razorpay)
```http
POST /api/payment/webhook
Content-Type: application/json
X-Razorpay-Signature: <webhook-signature>

{
  "event": "payment.captured",
  "payload": {
    "payment": {
      "entity": {
        "id": "pay_1234567890",
        "order_id": "order_1234567890",
        "status": "captured",
        "amount": 15999800
      }
    }
  }
}
```

---

## 🔔 Notifications

### Get Notifications
```http
GET /api/notifications/notifications?page=1&limit=10
Authorization: Bearer <customer-token>
```

### Mark Notification as Read
```http
PUT /api/notifications/notifications/1/read
Authorization: Bearer <customer-token>
```

### Mark All Notifications as Read
```http
PUT /api/notifications/notifications/read-all
Authorization: Bearer <customer-token>
```

---

## 📧 Contact Form

### Submit Contact Form
```http
POST /api/notifications/contact
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "message": "I have a question about your products. Can you help me?"
}
```

---

## 🌐 Public API

### Get Public Products
```http
GET /api/products?page=1&limit=10&search=iPhone&category=1&brand=1&minPrice=1000&maxPrice=100000
```

### Get Product by ID
```http
GET /api/products/1
```

### Search Products
```http
GET /api/products/search?q=iPhone&page=1&limit=10
```

### Get Featured Products
```http
GET /api/products/featured?limit=8
```

### Get Products by Category
```http
GET /api/products/category/1?page=1&limit=10
```

### Get Products by Brand
```http
GET /api/products/brand/1?page=1&limit=10
```

### Get All Brands
```http
GET /api/brands?page=1&limit=50
```

### Get All Categories
```http
GET /api/categories?page=1&limit=50
```

### Get All Stores
```http
GET /api/stores?page=1&limit=20
```

### Get Nearby Stores
```http
GET /api/stores/nearby?lat=28.6139&lng=77.2090&radius=5
```

### Get Store by ID
```http
GET /api/stores/1
```

---

## 📊 Response Format

All API responses follow a consistent format:

### Success Response
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error message",
  "errors": [ ... ],
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### Paginated Response
```json
{
  "success": true,
  "message": "Data retrieved successfully",
  "data": [ ... ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "totalPages": 10,
    "hasNext": true,
    "hasPrev": false
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

---

## 🔒 Authentication & Authorization

### JWT Token Structure
```json
{
  "userId": 1,
  "iat": 1640995200,
  "exp": 1641600000
}
```

### Token Usage
Include the JWT token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

### Token Expiration
- Default: 7 days
- Configurable via `JWT_EXPIRE` environment variable

---

## 🚨 Error Codes

| Code | Description |
|------|-------------|
| 400 | Bad Request - Invalid input data |
| 401 | Unauthorized - Invalid or missing token |
| 403 | Forbidden - Insufficient permissions |
| 404 | Not Found - Resource not found |
| 409 | Conflict - Resource already exists |
| 422 | Unprocessable Entity - Validation failed |
| 429 | Too Many Requests - Rate limit exceeded |
| 500 | Internal Server Error - Server error |

---

## 🧪 Postman Collection

### Import Collection
1. Download the Postman collection file
2. Import into Postman
3. Set up environment variables:
   - `base_url`: `http://localhost:3000/api`
   - `admin_token`: `<admin-jwt-token>`
   - `customer_token`: `<customer-jwt-token>`

### Environment Variables
```json
{
  "base_url": "http://localhost:3000/api",
  "admin_token": "",
  "customer_token": "",
  "razorpay_order_id": "",
  "razorpay_payment_id": ""
}
```

---

## 📝 Testing Examples

### Test Admin Registration
```bash
curl -X POST http://localhost:3000/api/admin/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Admin",
    "email": "admin@test.com",
    "password": "password123",
    "role": "admin"
  }'
```

### Test Customer Registration
```bash
curl -X POST http://localhost:3000/api/customers/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Customer",
    "email": "customer@test.com",
    "password": "password123",
    "latitude": 28.6139,
    "longitude": 77.2090
  }'
```

### Test Product Creation
```bash
curl -X POST http://localhost:3000/api/products/products \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <admin-token>" \
  -d '{
    "name": "Test Product",
    "sku": "TEST-001",
    "description": "Test product description",
    "price": 99.99,
    "brand_id": 1,
    "status": "active"
  }'
```

---

## 🔧 Configuration

### Database Configuration
- **Host**: `DB_HOST`
- **User**: `DB_USER`
- **Password**: `DB_PASS`
- **Database**: `DB_NAME`

### JWT Configuration
- **Secret**: `JWT_SECRET`
- **Expiration**: `JWT_EXPIRE`

### Razorpay Configuration
- **Key ID**: `RAZORPAY_KEY_ID`
- **Key Secret**: `RAZORPAY_KEY_SECRET`

### Email Configuration
- **SMTP Host**: `SMTP_HOST`
- **SMTP Port**: `SMTP_PORT`
- **SMTP User**: `SMTP_USER`
- **SMTP Password**: `SMTP_PASS`
- **Admin Email**: `ADMIN_EMAIL`

---

## 🚀 Deployment

### Production Environment
1. Set `NODE_ENV=production`
2. Use production database credentials
3. Set secure JWT secret
4. Configure production Razorpay keys
5. Set up production email service

### Docker Deployment
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

---

## 📈 Performance Considerations

- **Database Indexing**: Ensure proper indexes on frequently queried columns
- **Connection Pooling**: MySQL2 connection pooling is configured
- **Rate Limiting**: Basic rate limiting implemented
- **Caching**: Consider implementing Redis for caching
- **Load Balancing**: Use PM2 or similar for production

---

## 🔍 Monitoring & Logging

- **Morgan**: HTTP request logging
- **Console Logging**: Structured logging for errors
- **Health Check**: `/health` endpoint for monitoring
- **Request ID**: Unique request ID for tracing

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

---

## 📄 License

This project is licensed under the MIT License.

---

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Contact: admin@ecommerce.com

---

## 📚 Additional Resources

- [Express.js Documentation](https://expressjs.com/)
- [MySQL2 Documentation](https://github.com/sidorares/node-mysql2)
- [JWT Documentation](https://jwt.io/)
- [Razorpay Documentation](https://razorpay.com/docs/)
- [Jest Documentation](https://jestjs.io/)