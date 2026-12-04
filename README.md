# EventHive Backend

EventHive is a REST API for managing events and ticket bookings. Organizers create and manage events, while users browse events, book tickets and cancel their bookings.

## Links

- **Repository:** https://github.com/sajal458/EventHive
- **Live API:** https://new-folder-6-sajal-c254.vercel.app
- **Interview Video:** https://drive.google.com/drive/folders/1FiKHAOTEw7E6WaLQ1viJTmdu6RDPC7wJ?usp=sharing

## Features

- Signup and login with JWT authentication and bcrypt password hashing
- Two roles: `attendee` (default) and `organizer`
- Only organizers can create events, and only the owner can update or delete them
- Ticket booking with seat checks and automatic price calculation
- Organizers cannot book their own events
- Users can view and cancel their own bookings

## Tech Stack

Node.js, Express 5, TypeScript, PostgreSQL (native `pg` driver, no ORM), bcrypt, jsonwebtoken

## Getting Started

### 1. Prerequisites

- Node.js 22 or 24 (LTS)
- PostgreSQL

### 2. Clone and install

```bash
git clone https://github.com/sajal458/EventHive.git
cd EventHive
npm install
```

### 3. Environment variables

Create a `.env` file in the root directory:

```env
PORT=3000
DATABASE_URL=postgresql://username:password@localhost:5432/eventhive
JWT_SECRET=your_super_secret_key
JWT_EXPIRES_IN=7d
```

### 4. Run the server

```bash
npm run dev
```

The server runs at `http://localhost:3000`. The database tables are created automatically on startup.

For production:

```bash
npm run build
npm start
```

## API Endpoints

Base URL: `/api/v1`

Protected routes need the header `Authorization: Bearer <token>` (or just `<token>`).

### Auth

| Method | Endpoint | Access |
| :--- | :--- | :--- |
| `POST` | `/auth/signup` | Public |
| `POST` | `/auth/login` | Public |

Signup body (`role` is optional):

```json
{
  "name": "Sarah Connor",
  "email": "sarah@eventhive.com",
  "password": "securePassword123",
  "role": "organizer"
}
```

Login body:

```json
{
  "email": "sarah@eventhive.com",
  "password": "securePassword123"
}
```

### Events

| Method | Endpoint | Access |
| :--- | :--- | :--- |
| `POST` | `/events` | Organizer |
| `GET` | `/events` | Public |
| `GET` | `/events?search=TypeScript` | Public |
| `GET` | `/events/:id` | Public |
| `PATCH` | `/events/:id` | Event owner |
| `DELETE` | `/events/:id` | Event owner |

Create event body (for updates, send only the fields to change):

```json
{
  "title": "TypeScript Advanced Architecture",
  "description": "Deep dive into enterprise TS patterns.",
  "category": "tech",
  "date": "2026-12-30T10:00:00.000Z",
  "location": "Dhaka Tech Hub",
  "total_seats": 50,
  "price": 1500
}
```

An event with confirmed bookings cannot be deleted.

### Bookings

| Method | Endpoint | Access |
| :--- | :--- | :--- |
| `POST` | `/bookings` | Logged-in users |
| `GET` | `/bookings` | Logged-in users |
| `PATCH` | `/bookings/:id/cancel` | Booking owner |

Booking body:

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

## Response Format

Success:

```json
{ "success": true, "message": "Operation description", "data": {} }
```

Error:

```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [{ "field": "tickets_booked", "message": "Must be at least 1" }]
}
```

Status codes: `200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`

## Folder Structure

```text
src/
├── config/        # Environment config
├── DB/            # Database connection and table setup
├── middleware/    # Auth and error handling
├── modules/
│   ├── auth/      # Signup and login
│   ├── event/     # Event management
│   └── booking/   # Booking and cancellation
├── types/         # Shared types
├── app.ts         # Express app setup
└── server.ts      # Server entry point
```
