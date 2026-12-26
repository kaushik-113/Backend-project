# 01 — Auth, Users & Core Setup (Easy)

**Difficulty:** Easy  
**Concepts Covered:** Express app & server bootstrap, MongoDB connection (`mongoose`), standardized JSON responses, central error handling, password hashing (`bcryptjs`), JWT authentication, role middleware, input validation, and basic User CRUD.

## Files Included
- **Entry & Config:** `app.js`, `server.js`, `config/db.js`
- **Model:** `models/User.js`
- **Controllers:** `controllers/authController.js`, `controllers/userController.js`
- **Routes:** `routes/authRoutes.js`, `routes/userRoutes.js`
- **Middleware:** `middleware/authMiddleware.js`, `middleware/roleMiddleware.js`, `middleware/validationMiddleware.js`, `middleware/errorMiddleware.js`, `middleware/notFoundMiddleware.js`
- **Utils:** `utils/apiResponse.js`, `utils/AppError.js`, `utils/generateToken.js`, `utils/validators.js`
- **Tests:** `tests/auth.test.js`

## Key Endpoints
- `GET /api/health`
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `PATCH /api/auth/change-password`
- `GET/PUT /api/users/profile`, `GET /api/users/search`, and Admin routes (`/api/users`, `/:id/role`, `/:id/status`, `DELETE /:id`)
