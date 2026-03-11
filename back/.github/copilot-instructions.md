# Copilot Instructions for AI Coding Agents

## Project Overview

This is a Node.js backend for a project with a clear MVC structure. The codebase is organized into controllers, models, middleware, and routes. Each major resource (User, Department, Meeting, etc.) has its own model, controller, and route file.

## Architecture & Data Flow

- **Controllers**: Handle business logic for each resource. Example: `controllers/userController.js` manages user-related actions.
- **Models**: Mongoose schemas for MongoDB collections. Example: `models/User.js` defines the user schema.
- **Routes**: Define RESTful API endpoints, mapped to controller methods. Example: `routes/userRoutes.js`.
- **Middleware**: Auth and role-based access control are enforced via `middleware/authMiddleware.js` and `middleware/roleMiddleware.js`.
- **Entry Point**: `server.js` initializes Express, connects to MongoDB, and sets up routes.

## Developer Workflows

- **Start Server**: `node server.js` (or use `npm start` if defined in `package.json`).
- **Seed Database**: Run `node seed.js` to populate initial data.
- **Add Resource**: Create a new model, controller, and route file. Register the route in `server.js`.
- **Authentication**: JWT-based, enforced via middleware.

## Project-Specific Patterns

- **RESTful API**: All routes follow REST conventions (GET, POST, PUT, DELETE).
- **Separation of Concerns**: Business logic is in controllers, data schemas in models, routing in routes.
- **Error Handling**: Centralized in controllers; errors are sent as JSON responses.
- **Role-Based Access**: Use `roleMiddleware.js` to restrict access to certain endpoints.

## Integration Points

- **MongoDB**: All data is stored in MongoDB via Mongoose models.
- **JWT**: Used for authentication and authorization.
- **External Dependencies**: Check `package.json` for libraries (e.g., Express, Mongoose, jsonwebtoken).

## Examples

- To add a new resource (e.g., Notification):
  1. Create `models/Notification.js`.
  2. Create `controllers/notificationController.js`.
  3. Create `routes/notificationRoutes.js`.
  4. Register the route in `server.js`.

## Key Files & Directories

- `server.js`: Main entry point
- `controllers/`: Business logic
- `models/`: Data schemas
- `routes/`: API endpoints
- `middleware/`: Auth and role checks
- `seed.js`: Database seeding

---

**For AI agents:**

- Follow the established MVC pattern.
- Use existing controller/model/route structure for new features.
- Reference `server.js` for route registration and app setup.
- Use middleware for authentication and role checks.
- Maintain RESTful conventions and error handling patterns.
