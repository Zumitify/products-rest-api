# Products REST API

A simple RESTful API built with **Node.js + Express** and a **SQLite** database,
providing full CRUD (Create, Read, Update, Delete) operations for a `products`
resource.

SQLite is used so the project runs **fully locally with zero external setup** —
the database is just a file created automatically on first run.

---

## Features

- Full CRUD endpoints for `products` (POST, GET, PUT, PATCH, DELETE)
- SQLite persistence via [`better-sqlite3`](https://github.com/WiseLibs/better-sqlite3) (prepared statements, WAL mode)
- Request validation with clear, field-level error messages
- Centralized error handling with appropriate HTTP status codes
- Pagination on the list endpoint
- Health check endpoint
- Integration test suite (Node's built-in test runner)
- No global tooling required beyond Node.js

---

## Data model

Each **product** has the following fields:

| Field         | Type    | Notes                                         |
| ------------- | ------- | --------------------------------------------- |
| `id`          | integer | Auto-generated primary key                    |
| `name`        | string  | **Required**, 1–200 chars                     |
| `description` | string  | Optional, up to 2000 chars (defaults to `""`) |
| `price`       | number  | **Required**, must be `>= 0`                  |
| `quantity`    | integer | Optional, must be `>= 0` (defaults to `0`)    |
| `created_at`  | string  | Auto-set timestamp                            |
| `updated_at`  | string  | Auto-updated timestamp                        |

---

## Requirements

- **Node.js v18 or newer** (developed on Node 24). Check with `node --version`.
- npm (ships with Node.js).

---

## Setup & running locally

```bash
# 1. Install dependencies
npm install

# 2. (Optional) configure environment
cp .env.example .env        # then edit if you want a custom PORT or DB_PATH

# 3. (Optional) seed the database with sample products
npm run seed

# 4. Start the server
npm start
```

The server starts on **http://localhost:3000** by default. On first run it
creates the SQLite database file at `./data/products.db` automatically.

For development with auto-restart on file changes:

```bash
npm run dev
```

### Configuration

Configuration is read from environment variables (optionally via a `.env` file):

| Variable  | Default              | Description                                       |
| --------- | -------------------- | ------------------------------------------------- |
| `PORT`    | `3000`               | Port the HTTP server listens on                   |
| `DB_PATH` | `./data/products.db` | SQLite file path. Use `:memory:` for ephemeral DB |

---

## API reference

Base URL: `http://localhost:3000`

| Method   | Endpoint            | Description                          |
| -------- | ------------------- | ------------------------------------ |
| `GET`    | `/health`           | Health check                         |
| `GET`    | `/`                 | Lists available endpoints            |
| `POST`   | `/api/products`     | Create a product                     |
| `GET`    | `/api/products`     | List products (paginated)            |
| `GET`    | `/api/products/:id` | Get a single product                 |
| `PUT`    | `/api/products/:id` | Replace a product (all fields)       |
| `PATCH`  | `/api/products/:id` | Partially update a product           |
| `DELETE` | `/api/products/:id` | Delete a product                     |

### List query parameters

| Param    | Default | Description                       |
| -------- | ------- | --------------------------------- |
| `limit`  | `50`    | Max items to return (1–100)       |
| `offset` | `0`     | Number of items to skip           |

---

## Example requests (curl)

**Create a product**

```bash
curl -X POST http://localhost:3000/api/products \
  -H "Content-Type: application/json" \
  -d '{"name":"Coffee Mug","description":"Ceramic 350ml","price":12.50,"quantity":40}'
```

**List products**

```bash
curl http://localhost:3000/api/products
curl "http://localhost:3000/api/products?limit=10&offset=0"
```

**Get a single product**

```bash
curl http://localhost:3000/api/products/1
```

**Replace a product (PUT)**

```bash
curl -X PUT http://localhost:3000/api/products/1 \
  -H "Content-Type: application/json" \
  -d '{"name":"Big Mug","description":"500ml","price":16,"quantity":30}'
```

**Partially update a product (PATCH)**

```bash
curl -X PATCH http://localhost:3000/api/products/1 \
  -H "Content-Type: application/json" \
  -d '{"price":14.00}'
```

**Delete a product**

```bash
curl -X DELETE http://localhost:3000/api/products/1
```

---

## Responses & error handling

Successful responses return the product object (or, for the list endpoint, a
paginated envelope):

```json
{
  "id": 1,
  "name": "Coffee Mug",
  "description": "Ceramic 350ml",
  "price": 12.5,
  "quantity": 40,
  "created_at": "2026-06-10 12:00:00",
  "updated_at": "2026-06-10 12:00:00"
}
```

Errors return a consistent JSON shape with an appropriate HTTP status code:

```json
{
  "error": {
    "message": "Validation failed.",
    "details": [
      { "field": "name", "message": "name is required and must be a non-empty string." },
      { "field": "price", "message": "price must be greater than or equal to 0." }
    ]
  }
}
```

| Status | When                                                         |
| ------ | ------------------------------------------------------------ |
| `200`  | Successful GET / PUT / PATCH                                 |
| `201`  | Resource created (POST)                                      |
| `204`  | Resource deleted (DELETE)                                    |
| `400`  | Validation failed, invalid id, or malformed JSON            |
| `404`  | Resource or route not found                                  |
| `409`  | Database constraint violation                                |
| `500`  | Unexpected server error                                      |

---

## Running the tests

```bash
npm test
```

The test suite runs against an in-memory database (it never touches your real
data) and covers the full CRUD lifecycle plus validation and error cases.

---

## Project structure

```
.
├── src/
│   ├── app.js            # Express app: middleware, routes, error handling
│   ├── server.js         # Server entry point (start/shutdown)
│   ├── config.js         # Env/config loading
│   ├── db.js             # SQLite connection + schema
│   ├── errors.js         # ApiError class
│   ├── validation.js     # Request validation helpers
│   ├── seed.js           # Sample data seeding script
│   └── routes/
│       └── products.js   # CRUD route handlers
├── test/
│   └── api.test.js       # Integration tests
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

---

## License

MIT
