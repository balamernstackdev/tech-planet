# API Contract

This document defines the expected REST API endpoints that the Node.js backend must implement. The React frontend is currently mocked to expect these exact routes, response structures, and parameters.

## General Response Standard
All successful API responses should follow this structure:
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... },
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 328,
    "totalPages": 17
  }
}
```

Error responses:
```json
{
  "success": false,
  "message": "User not found",
  "error": {
    "code": "NOT_FOUND",
    "details": null
  }
}
```

## Endpoints

### Authentication
- `POST /auth/register` - Register a new customer
- `POST /auth/login` - Login with email and password
- `POST /auth/logout` - Invalidate session
- `POST /auth/refresh` - Refresh JWT token
- `POST /auth/forgot-password` - Send reset link
- `POST /auth/reset-password` - Reset password with token
- `POST /auth/verify-email` - Verify email with token
- `GET  /auth/me` - Get current user profile

### Products
- `GET    /products` - List products (supports query params: category, brand, minPrice, maxPrice, search, sort, page)
- `GET    /products/:slug` - Get product by slug
- `POST   /products` - [ADMIN] Create product
- `PATCH  /products/:id` - [ADMIN] Update product
- `DELETE /products/:id` - [ADMIN] Delete product

### Categories
- `GET    /categories` - List categories
- `POST   /categories` - [ADMIN] Create category
- `PATCH  /categories/:id` - [ADMIN] Update category
- `DELETE /categories/:id` - [ADMIN] Delete category

### Brands
- `GET    /brands` - List brands
- `POST   /brands` - [ADMIN] Create brand
- `PATCH  /brands/:id` - [ADMIN] Update brand
- `DELETE /brands/:id` - [ADMIN] Delete brand

### Cart
- `GET    /cart` - Get user cart
- `POST   /cart/items` - Add item to cart
- `PATCH  /cart/items/:id` - Update quantity
- `DELETE /cart/items/:id` - Remove item

### Wishlist
- `GET    /wishlist` - Get wishlist items
- `POST   /wishlist` - Add product to wishlist
- `DELETE /wishlist/:productId` - Remove product from wishlist

### Checkout
- `POST /checkout/validate` - Validate cart and stock
- `POST /shipping/check` - Check delivery options for pincode

### Orders
- `GET    /orders` - Get user's orders
- `GET    /orders/:id` - Get order by ID
- `POST   /orders` - Place a new order
- `PATCH  /orders/:id/status` - [ADMIN] Update order status

### Payments
- `POST /payments/create` - Create payment intent
- `POST /payments/verify` - Verify payment success

### Customers
- `GET   /customers` - [ADMIN] List customers
- `GET   /customers/:id` - [ADMIN] Get customer profile
- `PATCH /customers/:id` - [ADMIN] Update customer

### Coupons
- `GET    /coupons` - List coupons
- `POST   /coupons` - [ADMIN] Create coupon
- `PATCH  /coupons/:id` - [ADMIN] Update coupon
- `DELETE /coupons/:id` - [ADMIN] Delete coupon

### Reviews
- `GET    /reviews` - List reviews
- `POST   /reviews` - Submit a review
- `PATCH  /reviews/:id` - [ADMIN] Approve/Reject review
- `DELETE /reviews/:id` - [ADMIN] Delete review

### Inventory
- `GET  /inventory` - [ADMIN] Get inventory list
- `POST /inventory/:id/adjust` - [ADMIN] Adjust stock
- `GET  /inventory/:id/movements` - [ADMIN] Get stock history

### Banners
- `GET    /banners` - List active banners
- `POST   /banners` - [ADMIN] Create banner
- `PATCH  /banners/:id` - [ADMIN] Update banner
- `DELETE /banners/:id` - [ADMIN] Delete banner
