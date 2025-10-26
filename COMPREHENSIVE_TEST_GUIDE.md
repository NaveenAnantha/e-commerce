# 🧪 E-Commerce API Comprehensive Test Suite

## 📋 Overview
This document provides a complete testing guide for the E-Commerce REST API using Postman. The collection includes **100+ test cases** covering all endpoints with comprehensive validation.

## 🚀 Quick Setup

### 1. Prerequisites
- Node.js installed
- MySQL database running
- Postman installed

### 2. Environment Setup
1. **Import Collection**: `E-Commerce-API.postman_collection.json`
2. **Import Environment**: `E-Commerce-API.postman_environment.json`
3. **Configure Database**: Update `.env` file with your MySQL credentials
4. **Start Server**: `npm start` (runs on port 5000)

### 3. Test Execution Order
Run tests in the following sequence for best results:

## 📚 Complete Test Categories

### 1. 🏥 Health Check & System Tests
- **Health Check**: Server status validation
- **API Root**: API information and endpoints

**Test Cases:**
- ✅ Status code validation (200)
- ✅ Response structure validation
- ✅ Response time performance (< 1000ms)
- ✅ Required fields presence
- ✅ Data type validation

### 2. 🔐 Authentication Tests

#### Admin Authentication
- **Register Admin**: Create admin user
- **Login Admin**: Authenticate admin
- **Get Admin Profile**: Retrieve admin details
- **Get All Users**: List all users (admin only)

**Test Cases:**
- ✅ Registration validation (201 status)
- ✅ Login validation (200 status)
- ✅ JWT token format validation
- ✅ Role-based access control
- ✅ Password security (not returned in response)
- ✅ User data integrity
- ✅ Response time performance

#### Customer Authentication
- **Register Customer**: Create customer user
- **Login Customer**: Authenticate customer
- **Get Customer Profile**: Retrieve customer details
- **Update Customer Location**: Update GPS coordinates

**Test Cases:**
- ✅ Customer registration validation
- ✅ Location data validation
- ✅ Profile retrieval
- ✅ Location update functionality
- ✅ Authentication token management

### 3. 🏷️ Brand Management Tests
- **Create Brand**: Add new brand
- **Get All Brands**: List brands with pagination
- **Get Brand by ID**: Retrieve specific brand
- **Update Brand**: Modify brand details
- **Delete Brand**: Remove brand

**Test Cases:**
- ✅ CRUD operations validation
- ✅ Pagination functionality
- ✅ Data validation (required fields)
- ✅ Authorization (admin only)
- ✅ Error handling for invalid IDs
- ✅ Response structure consistency

### 4. 📂 Category Management Tests
- **Create Category**: Add new category
- **Get All Categories**: List categories with pagination
- **Get Category by ID**: Retrieve specific category
- **Update Category**: Modify category details
- **Delete Category**: Remove category

**Test Cases:**
- ✅ Category CRUD operations
- ✅ Hierarchical category support
- ✅ Pagination and filtering
- ✅ Data validation
- ✅ Authorization checks

### 5. 📦 Product Management Tests
- **Create Product**: Add new product
- **Get All Products**: List products with advanced filtering
- **Get Product by ID**: Retrieve specific product
- **Update Product**: Modify product details
- **Delete Product**: Remove product

**Test Cases:**
- ✅ Product CRUD operations
- ✅ Advanced filtering (category, brand, price range)
- ✅ Search functionality
- ✅ SKU uniqueness validation
- ✅ Price validation
- ✅ Image URL validation
- ✅ Status management

### 6. 🏪 Store Management Tests
- **Create Store**: Add new store
- **Get All Stores**: List stores with pagination
- **Get Store by ID**: Retrieve specific store
- **Get Nearby Stores**: Location-based search
- **Add Product to Store**: Link product to store
- **Update Product Stock**: Manage inventory
- **Remove Product from Store**: Unlink product
- **Update Store**: Modify store details
- **Delete Store**: Remove store

**Test Cases:**
- ✅ Store CRUD operations
- ✅ Location-based functionality (Haversine formula)
- ✅ Inventory management
- ✅ Stock quantity validation
- ✅ Store-product relationships
- ✅ Geographic search accuracy

### 7. 🛒 Shopping Cart Tests
- **Add to Cart**: Add product to cart
- **Get Cart**: Retrieve cart contents
- **Get Cart Summary**: Get cart totals
- **Update Cart Item**: Modify quantities
- **Remove from Cart**: Remove specific item
- **Clear Cart**: Empty entire cart

**Test Cases:**
- ✅ Cart operations validation
- ✅ Quantity management
- ✅ Price calculations
- ✅ Cart persistence
- ✅ User-specific cart isolation
- ✅ Stock availability checks

### 8. 📋 Order Management Tests
- **Create Order**: Create order from cart
- **Get Customer Orders**: List customer orders
- **Get Order by ID**: Retrieve specific order
- **Cancel Order**: Cancel pending order
- **Get All Orders (Admin)**: List all orders
- **Update Order Status (Admin)**: Change order status
- **Get Order Statistics (Admin)**: Analytics data

**Test Cases:**
- ✅ Order creation workflow
- ✅ Order status management
- ✅ Order cancellation logic
- ✅ Order history tracking
- ✅ Admin order management
- ✅ Order statistics and analytics

### 9. 💳 Payment Integration Tests
- **Create Razorpay Order**: Generate payment order
- **Get Razorpay Order**: Retrieve payment details
- **Verify Payment**: Payment verification
- **Get Payment Details**: Payment information
- **Payment Webhook**: Webhook handling

**Test Cases:**
- ✅ Payment order creation
- ✅ Payment verification process
- ✅ Webhook signature validation
- ✅ Payment status tracking
- ✅ Error handling for failed payments
- ✅ Security validation

### 10. 🔔 Notification Tests
- **Get Customer Notifications**: List user notifications
- **Mark Notification as Read**: Mark single notification
- **Mark All Notifications as Read**: Bulk mark as read
- **Get Unread Notification Count**: Count unread notifications
- **Get Admin Notifications**: Admin notification list
- **Get Contact Messages (Admin)**: Contact form messages
- **Mark Contact Message as Read**: Admin contact management
- **Get Unread Contact Message Count**: Contact message count

**Test Cases:**
- ✅ Notification delivery
- ✅ Read/unread status management
- ✅ Notification counting
- ✅ Contact form handling
- ✅ Admin notification management

### 11. 📞 Contact Form Tests
- **Submit Contact Form**: Send contact message

**Test Cases:**
- ✅ Contact form submission
- ✅ Email validation
- ✅ Message content validation
- ✅ Form data persistence

### 12. 🌐 Public API Tests
- **Get Public Products**: Browse products without auth
- **Get Public Product by ID**: View specific product
- **Search Products**: Search functionality
- **Get Featured Products**: Featured product listing
- **Get Products by Category**: Category-based listing
- **Get Products by Brand**: Brand-based listing
- **Get Public Brands**: List all brands
- **Get Public Categories**: List all categories
- **Get Public Stores**: List all stores
- **Get Public Nearby Stores**: Location-based store search
- **Get Public Store by ID**: View specific store

**Test Cases:**
- ✅ Public access validation
- ✅ Search functionality
- ✅ Filtering and pagination
- ✅ Location-based features
- ✅ Data consistency
- ✅ Performance optimization

## 🎯 Test Validation Categories

### 1. **Status Code Validation**
- ✅ 200: Success responses
- ✅ 201: Created resources
- ✅ 400: Bad request handling
- ✅ 401: Unauthorized access
- ✅ 403: Forbidden access
- ✅ 404: Not found resources
- ✅ 422: Validation errors
- ✅ 500: Server errors

### 2. **Response Structure Validation**
- ✅ Success field presence
- ✅ Message field validation
- ✅ Data field structure
- ✅ Timestamp validation
- ✅ Pagination structure
- ✅ Error field validation

### 3. **Data Validation**
- ✅ Required field presence
- ✅ Data type validation
- ✅ Format validation (email, phone, etc.)
- ✅ Range validation (prices, quantities)
- ✅ Uniqueness validation (SKU, email)
- ✅ Relationship validation

### 4. **Security Validation**
- ✅ JWT token format
- ✅ Authorization headers
- ✅ Password security
- ✅ Input sanitization
- ✅ SQL injection prevention
- ✅ XSS prevention

### 5. **Performance Validation**
- ✅ Response time limits
- ✅ Database query optimization
- ✅ Pagination efficiency
- ✅ Search performance
- ✅ Location query performance

### 6. **Business Logic Validation**
- ✅ Cart calculations
- ✅ Order processing
- ✅ Payment verification
- ✅ Inventory management
- ✅ Location calculations
- ✅ Notification delivery

## 📊 Test Data Management

### Sample Test Data
```json
{
  "admin": {
    "name": "Test Admin",
    "email": "admin@test.com",
    "password": "password123",
    "role": "admin"
  },
  "customer": {
    "name": "John Doe",
    "email": "customer@test.com",
    "password": "password123",
    "latitude": 28.6139,
    "longitude": 77.2090
  },
  "product": {
    "name": "iPhone 15",
    "sku": "IPH15-128",
    "description": "Latest iPhone with advanced features",
    "price": 79999,
    "brand_id": 1,
    "status": "active",
    "image_url": "https://example.com/iphone15.jpg",
    "categories": [1]
  },
  "store": {
    "name": "Main Store",
    "code": "MS001",
    "contact": "9876543210",
    "latitude": 28.6139,
    "longitude": 77.2090,
    "address": "123 Main Street, Delhi"
  }
}
```

## 🔧 Environment Variables

The collection uses these variables (auto-populated by tests):
- `base_url`: API base URL
- `admin_token`: JWT token for admin
- `customer_token`: JWT token for customer
- `admin_id`, `customer_id`: User IDs
- `product_id`, `brand_id`, `category_id`, `store_id`: Resource IDs
- `order_id`, `razorpay_order_id`: Order and payment IDs

## 🚨 Error Handling Tests

### Common Error Scenarios
- **Authentication Errors**: Invalid tokens, expired tokens
- **Authorization Errors**: Insufficient permissions
- **Validation Errors**: Missing fields, invalid formats
- **Not Found Errors**: Non-existent resources
- **Conflict Errors**: Duplicate resources
- **Server Errors**: Database connection issues

### Error Response Validation
- ✅ Error message clarity
- ✅ Error code consistency
- ✅ Error field structure
- ✅ Timestamp inclusion
- ✅ Request ID tracking

## 📈 Performance Testing

### Load Testing Scenarios
- **Concurrent Users**: Multiple simultaneous requests
- **Large Datasets**: Pagination with large catalogs
- **Search Performance**: Various query lengths
- **Location Queries**: Nearby store searches
- **Payment Processing**: High volume payments

### Performance Benchmarks
- ✅ Health check: < 1000ms
- ✅ Authentication: < 2000ms
- ✅ CRUD operations: < 3000ms
- ✅ Search queries: < 5000ms
- ✅ Location queries: < 4000ms
- ✅ Payment processing: < 10000ms

## 🎉 Success Criteria

### All Tests Must Pass:
- ✅ **Authentication & Authorization**: 100% pass rate
- ✅ **CRUD Operations**: All entities tested
- ✅ **Shopping Cart**: Complete workflow
- ✅ **Order Management**: End-to-end process
- ✅ **Payment Integration**: Full payment flow
- ✅ **Location Features**: Geographic functionality
- ✅ **Public API**: Unauthenticated access
- ✅ **Notification System**: Message delivery
- ✅ **Contact Form**: Form submission
- ✅ **Error Handling**: Comprehensive coverage
- ✅ **Response Format**: Consistent structure
- ✅ **Performance**: Within acceptable limits

## 🔄 Continuous Testing

### Automated Testing Setup
```bash
# Install Newman for CLI testing
npm install -g newman

# Run collection
newman run E-Commerce-API.postman_collection.json -e E-Commerce-API.postman_environment.json

# Run with reporting
newman run E-Commerce-API.postman_collection.json -e E-Commerce-API.postman_environment.json --reporters html --reporter-html-export report.html
```

### CI/CD Integration
- Set up automated test runs
- Monitor test results
- Track performance metrics
- Generate test reports
- Alert on failures

## 📝 Test Documentation

### Test Results Tracking
1. **Pass/Fail Status** for each test
2. **Response Times** for performance-critical endpoints
3. **Error Cases** encountered
4. **Edge Cases** discovered
5. **Performance Metrics** collected
6. **Coverage Analysis** completed

### Regression Testing
- Run full test suite after each deployment
- Test backward compatibility
- Verify data integrity
- Monitor performance degradation

---

## 🎯 Quick Test Commands

### Start Server
```bash
npm start
```

### Run All Tests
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

**🚀 The E-Commerce API is now ready for comprehensive testing with 100+ test cases covering all 18 features!**

This test suite ensures:
- ✅ Complete API coverage
- ✅ Robust error handling
- ✅ Performance validation
- ✅ Security testing
- ✅ Business logic validation
- ✅ Data integrity checks

