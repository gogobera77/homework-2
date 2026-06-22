# Products API

REST API built with Node.js, Express, and Mongoose.

## Setup

```bash
npm install
cp .env.example .env   # set MONGODB_URI
npm run dev            # nodemon hot-reload
```

---

## Data model — Product

| Field | Type | Notes |
|---|---|---|
| `title` | String | required, indexed |
| `category` | String | required |
| `price` | Number | required, ≥ 0 |
| `warehouses` | Array | `[{ warehouseId, warehouseName, quantity }]` |
| `specifications` | Map | free-form key/value (e.g. `{ color, weight }`) |
| `totalStock` | virtual | sum of all warehouse quantities |

---

## Endpoints

### GET /products
Returns all products.

### GET /products/:id
Returns one product by MongoDB `_id`.

**404** when not found.

### POST /products
Creates a product.

```json
{
  "title": "Wireless Headphones X1",
  "category": "Electronics",
  "price": 149.99,
  "warehouses": [
    { "warehouseId": "WH-EU-01", "warehouseName": "Berlin", "quantity": 200 },
    { "warehouseId": "WH-US-01", "warehouseName": "Chicago", "quantity": 85 }
  ],
  "specifications": {
    "color": "Midnight Black",
    "batteryLife": "30h",
    "connectivity": "Bluetooth 5.3",
    "weight": "250g"
  }
}
```

### PATCH /products/:id/specifications
Merges supplied key/value pairs into `specifications`.
Existing keys not mentioned are left untouched.

```json
{
  "specifications": {
    "color": "Arctic White",
    "noiseCancellation": true
  }
}
```

### GET /products/search
Paginated search with optional filters.

| Param | Type | Default | Description |
|---|---|---|---|
| `title` | string | — | Case-insensitive partial match |
| `category` | string | — | Case-insensitive partial match |
| `minPrice` | number | — | Lower price bound |
| `maxPrice` | number | — | Upper price bound |
| `page` | number | 1 | Page number |
| `limit` | number | 10 | Items per page (max 100) |
| `sortBy` | string | `createdAt` | `createdAt`, `price`, `title` |
| `order` | string | `desc` | `asc` or `desc` |

**Example**
```
GET /products/search?title=headphone&minPrice=50&maxPrice=300&page=1&limit=5&sortBy=price&order=asc
```

**Response**
```json
{
  "success": true,
  "pagination": {
    "total": 12,
    "page": 1,
    "limit": 5,
    "totalPages": 3,
    "hasNextPage": true,
    "hasPrevPage": false
  },
  "data": [...]
}
```

---

## Project layout

```
src/
  app.js                      ← entry point, DB connection
  models/
    Product.js                ← Mongoose schema & model
  controllers/
    productController.js      ← route handlers
  routes/
    productRoutes.js          ← Express router
  middleware/
    errorHandler.js           ← centralised error handling
```
