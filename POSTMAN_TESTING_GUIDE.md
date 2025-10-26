# 🧪 E-Commerce API Postman Testing Guide

## 📋 Overview
This guide provides comprehensive testing instructions for the E-Commerce REST API using Postman. The API runs on **port 5000** and includes all 18 implemented features.

## 🚀 Quick Start

### 1. Import Collection & Environment
1. **Import Collection**: `E-Commerce-API.postman_collection.json`
2. **Import Environment**: `E-Commerce-API.postman_environment.json`
3. **Select Environment**: Choose "E-Commerce API Environment"

### 2. Start the Server
```bash
cd e-commerce
npm start
```
Server will run on: `http://localhost:5000`

## 🔧 Environment Variables
The collection uses these variables (auto-populated by tests):
- `base_url`: `http://localhost:5000/api`
- `admin_token`: JWT token for admin (auto-set after login)
- `customer_token`: JWT token for customer (auto-set after login)
- `admin_id`, `customer_id`, `product_id`, `brand_id`, `category_id`, `store_id`, `order_id`: Auto-populated IDs

## 📚 Testing Workflow

### Phase 1: Health Check & API Root
1. **Health Check** - Verify server is running
2. **API Root** - Get API information and available endpoints

### Phase 2: Authentication Setup
1. **Register Admin** - Creates admin user
2. **Login Admin** - Gets admin JWT token
3. **Register Customer** - Creates customer user
4. **Login Customer** - Gets customer JWT token

### Phase 3: Data Setup (Admin Only)
1. **Create Brand** - Creates a brand
2. **Create Category** - Creates a category
3. **Create Product** - Creates a product with brand/category
4. **Create Store** - Creates a store

### Phase 4: Store Management (Admin Only)
1. **Add Product to Store** - Links product to store
2. **Update Product Stock** - Updates stock quantity
3. **Get Store Details** - Views store with products

### Phase 5: Customer Shopping Flow
1. **Add to Cart** - Customer adds product to cart
2. **Get Cart** - View cart contents
3. **Create Order** - Create order from cart
4. **Get Order Details** - View order information

### Phase 6: Payment Integration
1. **Create Razorpay Order** - Generate payment order
2. **Verify Payment** - Simulate payment verification
3. **Payment Webhook** - Test webhook handling

### Phase 7: Public API Testing
1. **Get Public Products** - Browse products without auth
2. **Search Products** - Search functionality
3. **Get Featured Products** - Featured product listing
4. **Get Nearby Stores** - Location-based store search

### Phase 8: Notifications & Contact
1. **Submit Contact Form** - Test contact form
2. **Get Notifications** - View user notifications
3. **Mark Notifications as Read** - Notification management

## 🎯 Key Test Scenarios

### Authentication Tests
- ✅ Admin registration and login
- ✅ Customer registration and login
- ✅ JWT token validation
- ✅ Protected route access
- ✅ Unauthorized access handling

### CRUD Operations
- ✅ Brand management (Create, Read, Update, Delete)
- ✅ Category management (Create, Read, Update, Delete)
- ✅ Product management (Create, Read, Update, Delete)
- ✅ Store management (Create, Read, Update, Delete)

### Shopping Cart Tests
- ✅ Add items to cart
- ✅ Update cart item quantities
- ✅ Remove items from cart
- ✅ Clear entire cart
- ✅ Cart total calculation

### Order Management Tests
- ✅ Create order from cart
- ✅ Order status tracking
- ✅ Order cancellation
- ✅ Order history for customers
- ✅ Order management for admins

### Payment Integration Tests
- ✅ Razorpay order creation
- ✅ Payment verification
- ✅ Webhook handling
- ✅ Payment status updates

### Location-Based Features
- ✅ Customer location updates
- ✅ Nearby store search (Haversine formula)
- ✅ Store location management

### Public API Tests
- ✅ Product browsing without authentication
- ✅ Search functionality
- ✅ Filtering by category, brand, price
- ✅ Pagination support

## 🔍 Test Data Examples

### Sample Admin User
```json
{
  "name": "Test Admin",
  "email": "admin@test.com",
  "password": "password123",
  "role": "admin"
}
```

### Sample Customer User
```json
{
  "name": "John Doe",
  "email": "customer@test.com",
  "password": "password123",
  "latitude": 28.6139,
  "longitude": 77.2090
}
```

### Sample Product
```json
{
  "name": "iPhone 15",
  "sku": "IPH15-128",
  "description": "Latest iPhone with advanced features",
  "price": 79999,
  "brand_id": 1,
  "status": "active",
  "image_url": "https://example.com/iphone15.jpg",
  "categories": [1]
}
```

### Sample Store
```json
{
  "name": "Main Store",
  "code": "MS001",
  "contact": "9876543210",
  "latitude": 28.6139,
  "longitude": 77.2090,
  "address": "123 Main Street, Delhi"
}
```

## 📊 Expected Response Formats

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

## 🚨 Common Test Cases

### Authentication Errors
- **401 Unauthorized**: Missing or invalid token
- **403 Forbidden**: Insufficient permissions
- **400 Bad Request**: Invalid credentials

### Validation Errors
- **422 Unprocessable Entity**: Validation failed
- **400 Bad Request**: Missing required fields
- **409 Conflict**: Duplicate resources

### Not Found Errors
- **404 Not Found**: Resource doesn't exist
- **400 Bad Request**: Invalid ID format

## 🔧 Troubleshooting

### Server Not Starting
1. Check if port 5000 is available
2. Verify MySQL database connection
3. Check .env file configuration

### Authentication Issues
1. Ensure tokens are properly set in environment
2. Check token expiration
3. Verify user exists in database

### Database Errors
1. Ensure MySQL is running
2. Check database credentials in .env
3. Verify database exists

## 📈 Performance Testing

### Load Testing Scenarios
1. **Concurrent Users**: Test with multiple simultaneous requests
2. **Large Datasets**: Test pagination with large product catalogs
3. **Search Performance**: Test search with various query lengths
4. **Location Queries**: Test nearby store searches

### Stress Testing
1. **High Volume Orders**: Create multiple orders simultaneously
2. **Cart Operations**: Test cart operations under load
3. **Payment Processing**: Test payment verification under load

## 🎉 Success Criteria

### All Tests Should Pass:
- ✅ Authentication and authorization
- ✅ CRUD operations for all entities
- ✅ Shopping cart functionality
- ✅ Order management
- ✅ Payment integration
- ✅ Location-based features
- ✅ Public API access
- ✅ Notification system
- ✅ Contact form submission
- ✅ Error handling
- ✅ Response format consistency

## 📝 Test Results Documentation

After running all tests, document:
1. **Pass/Fail Status** for each test
2. **Response Times** for performance-critical endpoints
3. **Error Cases** encountered
4. **Edge Cases** discovered
5. **Performance Metrics** collected

## 🔄 Continuous Testing

### Automated Testing
- Set up Postman Newman for CI/CD
- Create test scripts for critical paths
- Monitor API performance over time

### Regression Testing
- Run full test suite after each deployment
- Test backward compatibility
- Verify data integrity

---

## 🎯 Quick Test Commands

### Start Server
```bash
npm start
```

### Run Tests (if Newman is installed)
```bash
newman run E-Commerce-API.postman_collection.json -e E-Commerce-API.postman_environment.json
```

### Health Check
```bash
curl http://localhost:5000/health
```

### API Root
```bash
curl http://localhost:5000/api
```

---

**Happy Testing! 🚀**

The E-Commerce API is now ready for comprehensive testing with all 18 features implemented and working on port 5000.


