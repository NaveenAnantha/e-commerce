# 🔧 Postman Login Troubleshooting Guide

## ✅ **Step-by-Step Postman Setup**

### 1. **Create New Request**
- Click "New" → "Request"
- Name: "Admin Login"
- Method: `POST`
- URL: `http://localhost:5000/api/admin/login`

### 2. **Set Headers**
- Go to "Headers" tab
- Add: `Content-Type` = `application/json`

### 3. **Set Body**
- Go to "Body" tab
- Select "raw"
- Select "JSON" from dropdown
- Enter:
```json
{
  "email": "admin@ecommerce.com",
  "password": "admin123"
}
```

### 4. **Send Request**
- Click "Send"
- Check the response in the bottom panel

## 🚨 **Common Issues & Solutions**

### Issue 1: "Cannot POST" Error
**Problem:** Server not running
**Solution:** 
```bash
cd e-commerce
npm start
```

### Issue 2: "Connection Refused"
**Problem:** Wrong port or server not started
**Solution:** 
- Check server is running on port 5000
- Verify URL: `http://localhost:5000/api/admin/login`

### Issue 3: "Invalid credentials"
**Problem:** Wrong email/password
**Solution:** 
- Use: `admin@ecommerce.com` / `admin123`
- Or register a new admin first

### Issue 4: "Validation failed"
**Problem:** Missing or invalid data
**Solution:** 
- Ensure Content-Type header is set
- Check JSON format is valid
- Verify required fields are present

### Issue 5: Empty Response
**Problem:** Server error or database issue
**Solution:** 
- Check server console for errors
- Verify database connection
- Check .env file configuration

## 📋 **Expected Response Format**

### Success Response (200):
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": 1,
      "name": "Default Admin",
      "email": "admin@ecommerce.com",
      "role": "admin",
      "created_at": "2024-01-01T00:00:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### Error Response (401):
```json
{
  "success": false,
  "message": "Invalid credentials",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## 🔍 **Debugging Steps**

### 1. **Check Server Status**
```bash
# Test health endpoint
curl http://localhost:5000/health
```

### 2. **Test with Default Admin**
The server creates a default admin user:
- **Email:** `admin@ecommerce.com`
- **Password:** `admin123`

### 3. **Check Database Connection**
Make sure your `.env` file has correct database settings:
```
DB_HOST=localhost
DB_USER=root
DB_PASS=
DB_NAME=ecommerce_db
```

### 4. **Verify Collection Variables**
In Postman, check that your environment variables are set:
- `base_url`: `http://localhost:5000/api`
- `admin_token`: (will be set after successful login)

## 🎯 **Quick Test Commands**

### Test Login with PowerShell:
```powershell
$body = @{
    email = "admin@ecommerce.com"
    password = "admin123"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:5000/api/admin/login" -Method POST -ContentType "application/json" -Body $body
```

### Test with curl (if available):
```bash
curl -X POST http://localhost:5000/api/admin/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@ecommerce.com","password":"admin123"}'
```

## 📱 **Postman Collection Import**

1. **Import Collection:**
   - File → Import → `E-Commerce-API.postman_collection.json`

2. **Import Environment:**
   - File → Import → `E-Commerce-API.postman_environment.json`

3. **Select Environment:**
   - Top-right dropdown → "E-Commerce API Environment"

4. **Run Tests:**
   - Select "Admin Authentication" folder
   - Run "Register Admin" first
   - Then run "Login Admin"

## 🔧 **Environment Variables**

Make sure these are set in your Postman environment:
- `base_url`: `http://localhost:5000/api`
- `admin_token`: (auto-populated after login)
- `admin_id`: (auto-populated after login)

## 📊 **Test Scripts**

The collection includes test scripts that automatically:
- Validate response status codes
- Check response structure
- Extract and store tokens
- Set environment variables

## 🚀 **Next Steps**

Once login works:
1. **Copy the token** from the response
2. **Set it in Authorization header** for protected routes:
   - Type: Bearer Token
   - Token: `{{admin_token}}`
3. **Test other endpoints** like:
   - Get Admin Profile
   - Create Brand
   - Create Product

---

**If you're still having issues, please share:**
1. The exact error message you see
2. Your Postman request configuration
3. The server console output
4. The response you're getting
