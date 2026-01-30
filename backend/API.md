# Store Rating App API Documentation

## Base URL
```
http://localhost:5000/api
```

## Authentication
Most endpoints require JWT authentication. Include the token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

## Endpoints

### Authentication

#### POST /auth/signup
Create a new user account.

**Request Body:**
```json
{
  "name": "string",
  "email": "string",
  "password": "string",
  "address": "string"
}
```

**Response:**
```json
{
  "message": "User created successfully",
  "token": "jwt_token",
  "user": {
    "id": "number",
    "name": "string",
    "email": "string",
    "role": "user | store_owner | admin"
  }
}
```

#### POST /auth/login
Login with existing credentials.

**Request Body:**
```json
{
  "email": "string",
  "password": "string"
}
```

**Response:**
```json
{
  "message": "Login successful",
  "token": "jwt_token",
  "user": {
    "id": "number",
    "name": "string",
    "email": "string",
    "role": "user | store_owner | admin"
  }
}
```

### Stores

#### GET /stores
Get all stores with pagination and filters.

**Query Parameters:**
- page (optional): number
- limit (optional): number
- name (optional): string
- address (optional): string

**Response:**
```json
{
  "stores": [
    {
      "id": "number",
      "name": "string",
      "email": "string",
      "address": "string",
      "averageRating": "number",
      "owner": {
        "name": "string"
      }
    }
  ],
  "total": "number",
  "page": "number",
  "totalPages": "number"
}
```

#### GET /stores/:id
Get store details by ID.

**Response:**
```json
{
  "id": "number",
  "name": "string",
  "email": "string",
  "address": "string",
  "averageRating": "number",
  "userRating": "number | null",
  "owner": {
    "name": "string"
  }
}
```

### Ratings

#### POST /ratings
Submit or update a rating for a store.

**Request Body:**
```json
{
  "storeId": "number",
  "rating": "number (1-5)"
}
```

**Response:**
```json
{
  "message": "Rating submitted successfully",
  "rating": {
    "id": "number",
    "rating": "number",
    "userId": "number",
    "storeId": "number",
    "createdAt": "string",
    "updatedAt": "string"
  }
}
```

#### GET /ratings/store/:storeId
Get all ratings for a store.

**Response:**
```json
[
  {
    "id": "number",
    "rating": "number",
    "user": {
      "name": "string",
      "email": "string"
    },
    "createdAt": "string"
  }
]
```

### Users

#### GET /users (Admin only)
Get all users with pagination and filters.

**Query Parameters:**
- page (optional): number
- limit (optional): number
- name (optional): string
- email (optional): string
- role (optional): string

**Response:**
```json
{
  "users": [
    {
      "id": "number",
      "name": "string",
      "email": "string",
      "address": "string",
      "role": "string"
    }
  ],
  "total": "number",
  "page": "number",
  "totalPages": "number"
}
```

## Error Responses

All endpoints may return the following error responses:

### 400 Bad Request
```json
{
  "errors": [
    {
      "msg": "Error message",
      "param": "field_name",
      "location": "body"
    }
  ]
}
```

### 401 Unauthorized
```json
{
  "error": "Unauthorized"
}
```

### 403 Forbidden
```json
{
  "error": "Access denied"
}
```

### 404 Not Found
```json
{
  "error": "Resource not found"
}
```

### 500 Server Error
```json
{
  "error": "Server error message"
}
```