# WealthFlow API

WealthFlow is a Node.js REST API for a financial institution mobile app. It includes JWT authentication, user profile management, assets and liabilities tracking, and net worth history for graphing.

## Stack

- Node.js
- Express.js
- MongoDB with Mongoose
- JWT authentication
- bcrypt password hashing
- Joi validation
- Morgan + Winston logging

## Security Model

This API now uses standard JSON request and response bodies.

- passwords are hashed with bcrypt before storage
- JWT protects authenticated endpoints
- sensitive traffic should be sent over HTTPS in real deployments

Important:
- the server hashes passwords for storage
- passwords are not encrypted by this backend during transport
- if you want secure transport, use HTTPS/TLS

## Why MongoDB

MongoDB works well here because:

- the entities are simple and user-scoped
- asset, liability, and snapshot records are document-friendly
- net worth history is naturally append-oriented

## Architecture

The code follows a layered structure:

1. `routes` expose HTTP endpoints
2. `middleware` handles auth, validation, responses, and errors
3. `controllers` process HTTP requests
4. `services` contain business rules
5. `repositories` handle database queries
6. `models` define Mongoose schemas

## Project Structure

```text
wealthflow/
  .env.example
  .gitignore
  package.json
  README.md
  postman/
    wealthflow.postman_collection.json
  src/
    app.js
    server.js
    config/
    constants/
    controllers/
    database/
    middleware/
    models/
    repositories/
    routes/
    services/
    utils/
    validations/
```

## Main Files

- [src/app.js](/Users/murtazaagaz/Development/backend/wealthflow/src/app.js): Express app and middleware registration
- [src/server.js](/Users/murtazaagaz/Development/backend/wealthflow/src/server.js): database bootstrap and server startup
- [src/config/index.js](/Users/murtazaagaz/Development/backend/wealthflow/src/config/index.js): environment loading and validation
- [src/middleware/auth.middleware.js](/Users/murtazaagaz/Development/backend/wealthflow/src/middleware/auth.middleware.js): JWT verification
- [src/middleware/response.middleware.js](/Users/murtazaagaz/Development/backend/wealthflow/src/middleware/response.middleware.js): standard API response helper
- [src/services/auth.service.js](/Users/murtazaagaz/Development/backend/wealthflow/src/services/auth.service.js): registration and login logic
- [src/services/networth.service.js](/Users/murtazaagaz/Development/backend/wealthflow/src/services/networth.service.js): net worth calculation and filters

## Environment Variables

Create a `.env` file in the root directory of the project. You can use [.env.example](.env.example) as a template.

```env
PORT=4000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/wealthflow
JWT_SECRET=replace-with-a-long-random-jwt-secret
JWT_EXPIRES_IN=1d
LOG_LEVEL=info
```

### Meaning

- `PORT`: API server port
- `NODE_ENV`: runtime environment
- `MONGODB_URI`: MongoDB connection string
- `JWT_SECRET`: secret used to sign JWTs
- `JWT_EXPIRES_IN`: token expiry
- `LOG_LEVEL`: logger verbosity

## Running Locally

**Recommended: Use the Automated Setup Scripts**
We provide scripts that will automatically install Node.js, MongoDB, and other dependencies for you. Please see the [**Setup Guide**](SETUP_GUIDE.md) for instructions on using `setup-win.cmd` (Windows) or `setup-mac.sh` (macOS/Linux).

**Manual Setup:**

1. Install dependencies:

```bash
npm install
```

2. Create a `.env` file in the root directory using `.env.example`:

```bash
cp .env.example .env
```

3. Start local MongoDB and keep `MONGODB_URI=mongodb://127.0.0.1:27017/wealthflow`

4. Start the API:

```bash
npm run dev
```

5. Check health:

```http
GET http://localhost:4000/health
```

## API Base URL

All API routes are mounted under:

`/api/v1`

## Response Format

Every response uses:

```json
{
  "success": true,
  "message": "Human-readable message",
  "data": {}
}
```

## Authentication

### Register

`POST /api/v1/auth/register`

Request body:

```json
{
  "email": "user@example.com",
  "password": "Password@123"
}
```

Behavior:

- validates input
- checks for duplicate email
- hashes password with bcrypt
- creates the user
- returns JWT + user profile

### Login

`POST /api/v1/auth/login`

Request body:

```json
{
  "email": "user@example.com",
  "password": "Password@123"
}
```

Behavior:

- validates input
- compares password against stored bcrypt hash
- returns JWT on success

### Auth Header

Protected routes require:

```http
Authorization: Bearer <token>
```

## Modules

### User

`GET /api/v1/users/me`

Returns:

- `id`
- `email`
- `createdAt`

### Assets

- `GET /api/v1/assets`
- `POST /api/v1/assets`
- `PUT /api/v1/assets/:id`
- `DELETE /api/v1/assets/:id`

Asset fields:

- `id`
- `userId`
- `name`
- `amount`
- `createdAt`

Example create body:

```json
{
  "name": "Cash",
  "amount": 120000
}
```

### Liabilities

- `GET /api/v1/liabilities`
- `POST /api/v1/liabilities`
- `PUT /api/v1/liabilities/:id`
- `DELETE /api/v1/liabilities/:id`

Liability fields:

- `id`
- `userId`
- `name`
- `amount`
- `createdAt`

Example create body:

```json
{
  "name": "Mortgage",
  "amount": 50000
}
```

### Net Worth

Formula:

`net worth = sum(assets) - sum(liabilities)`

Endpoints:

- `GET /api/v1/networth?filter=1W|1M|6M|1Y|YTD|MAX`
- `POST /api/v1/networth/recalculate`

The timeline response includes:

- `timeline`
- `lastUpdated`
- `percentageChange`
- `absoluteChange`

## Validation

### Auth

- email must be valid
- password length must be between 8 and 128

### Assets And Liabilities

- `name` must be 2 to 100 characters
- `amount` must be a number
- `amount` must be at least 0
- update requests must contain at least one field

### Net Worth Filter

Allowed values:

- `1W`
- `1M`
- `6M`
- `1Y`
- `YTD`
- `MAX`

## Error Handling

Errors are centralized in [src/middleware/error.middleware.js](/Users/murtazaagaz/Development/backend/wealthflow/src/middleware/error.middleware.js).

Examples:

```json
{
  "success": false,
  "message": "Invalid credentials",
  "data": null
}
```

```json
{
  "success": false,
  "message": "Validation failed",
  "data": [
    "\"email\" must be a valid email"
  ]
}
```

## Logging

Logging is configured in [src/config/logger.js](/Users/murtazaagaz/Development/backend/wealthflow/src/config/logger.js).

- Morgan logs HTTP requests
- Winston logs structured app events

## Postman

The Postman collection lives at:

[postman/wealthflow.postman_collection.json](/Users/murtazaagaz/Development/backend/wealthflow/postman/wealthflow.postman_collection.json)

Use plain JSON bodies in Postman. No request encryption is required.

## Suggested Next Steps

- add Swagger/OpenAPI docs
- add automated tests with Jest and Supertest
- add refresh tokens
- add rate limiting and audit logging
- add Docker support
