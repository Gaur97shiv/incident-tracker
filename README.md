# Incident Tracker

A full-stack incident management application for tracking and managing operational incidents. Users can create, view, update, filter, sort, and paginate through incidents with different severity levels (SEV1-SEV4) and statuses (OPEN, MITIGATED, RESOLVED).

## Project Structure

This is a monorepo with the following structure:

```
incident-tracker/
├── client/           # React frontend (Vite-based SPA)
├── server/           # Express backend (Node.js)
├── shared/           # Shared schemas, types, and route definitions
└── script/           # Build and utility scripts
```

## Tech Stack

### Frontend

- **Framework**: React 18 with Vite
- **Styling**: Tailwind CSS with Shadcn UI component library (new-york style)
- **State Management**: TanStack React Query for server state management
- **Form Handling**: React Hook Form with Zod schema validation
- **Icons**: Lucide React
- **UI Components**: Radix UI primitives

### Backend

- **Runtime**: Node.js with TypeScript (tsx)
- **Framework**: Express 5
- **Database**: MongoDB via Mongoose
- **Routing**: Express with shared route definitions
- **Validation**: Zod schemas

## Setup & Installation

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- MongoDB connection string (for production)

### Install Dependencies

```bash
npm install
```

## Development

Start the development server (runs both frontend and backend):

```bash
npm run dev
```

The application will be available at:

- **Frontend**: http://localhost:5000
- **Backend API**: http://localhost:5000/api

## API Endpoints

| Method | Path                 | Purpose                                          |
| ------ | -------------------- | ------------------------------------------------ |
| GET    | `/api/incidents`     | List incidents (paginated, filterable, sortable) |
| POST   | `/api/incidents`     | Create a new incident                            |
| GET    | `/api/incidents/:id` | Get a single incident by ID                      |
| PATCH  | `/api/incidents/:id` | Update an existing incident                      |

### Query Parameters

For `GET /api/incidents`:

- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10)
- `search`: Search term for incident title/description
- `sort`: Field to sort by (default: createdAt)
- `order`: Sort order - `asc` or `desc`
- `severity`: Filter by severity (SEV1, SEV2, SEV3, SEV4)
- `status`: Filter by status (OPEN, MITIGATED, RESOLVED)

## Available Scripts

- `npm run dev`: Start development server
- `npm run build`: Build for production
- `npm start`: Run production build
- `npm run check`: TypeScript type checking
- `npm run db:push`: Push database schema changes

## Architecture Details

### Shared Layer (`/shared`)

- **`routes.js`**: API route definitions with paths, methods, validation schemas
- **`schema.js`**: Zod schemas for incident validation and type definitions

### Frontend (`/client`)

- Path aliases:
  - `@`: Maps to `client/src`
  - `@shared`: Maps to `shared/`
  - `@assets`: Maps to `attached_assets/`
- Custom hooks:
  - `use-incidents.js`: Encapsulates all incident CRUD operations
  - `use-toast.js`: Toast notifications
- Entry point: `client/src/main.jsx`

### Backend (`/server`)

- Entry point: `server/index.ts` (dev) / `server/index.js` (production)
- `storage.js`: Abstracts database operations
- `routes.js`: Wires up API endpoints
- Auto-seeds ~200 sample incidents on first run
- Vite dev server integrated as middleware for HMR
- Static files served from `dist/public` in production

## Future Improvements

- Add user authentication to track who creates/updates incidents
- Implement WebSocket support for real-time updates
- Add audit logging for incident changes
- Expand test coverage
- Add advanced filtering and search capabilities
- Implement incident assignment and team collaboration features
