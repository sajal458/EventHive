# EventHive Backend

EventHive is a backend REST API for managing events and ticket bookings. Organizers can create and manage events, while attendees can browse upcoming events, book tickets, and cancel their bookings if plans change.

I built this project using **Node.js**, **Express**, **TypeScript**, and **PostgreSQL** (using the raw pg driver without an ORM).

---

## Features

- **User Authentication:** Sign up and log in using JWT (JSON Web Tokens) and bcryptjs for password hashing.
- **Role-Based Access:** Supports two roles: attendee (default) and organizer. Only organizers can create events, and only the event's creator can update or delete it.
- **Event Management:** Full CRUD operations for events with seat tracking and pricing.
- **Ticket Booking System:**
  - Attendees can book tickets for upcoming events.
  - Prevents organizers from booking their own events.
  - Checks for past event dates and available seats before confirming.
  - Automatically calculates `total_price` and updates remaining seats.
  - Users can view their own booking history and cancel bookings (which restores the seats back to the event).

---

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Language:** TypeScript
- **Database:** PostgreSQL (pg)
- **Authentication:** jsonwebtoken & bcryptjs

---

## Getting Started

Follow these steps to run the project locally on your machine.

### 1. Prerequisites

Make sure you have the following installed:
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- [PostgreSQL](https://www.postgresql.org/)

### 2. Clone the Repository

```bash
git clone <your-repository-url>
cd eventhive-backend
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Environment Variables

Create a `.env` file in the root directory of the project and add your own values:

```env
PORT=5000
DATABASE_URL=postgresql://username:password@localhost:5432/eventhive
JWT_SECRET=your_super_secret_key
```

> **Note:** Replace `username`, `password`, and `eventhive` with your actual PostgreSQL credentials and database name.

### 5. Run the Server

For development (with auto-reload):

```bash
npm run dev
```

The server should now be running at `http://localhost:5000`.

---

## API Endpoints

All routes are prefixed with `/api/v1`.

### Auth
| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/signup` | Register a new user (`attendee` or `organizer`) | Public |
| `POST` | `/auth/login` | Log in and receive a JWT token | Public |

### Events
| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `GET` | `/events` | Get all events | Public |
| `GET` | `/events/:id` | Get a single event by ID | Public |
| `POST` | `/events` | Create a new event | Organizer only |
| `PATCH` | `/events/:id` | Update an event | Event Creator |
| `DELETE` | `/events/:id` | Delete an event | Event Creator |

### Bookings
| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `POST` | `/bookings` | Book tickets for an event | Authenticated Users |
| `GET` | `/bookings` | Get all bookings for the logged-in user | Authenticated Users |
| `PATCH` | `/bookings/:id/cancel` | Cancel a booking and restore seats | Booking Owner |

---

## Folder Structure

The project follows a modular pattern to keep routes, controllers, and database logic organized:

```text
src/
├── config/          # Database connection and environment config
├── middlewares/     # Auth and role-checking middlewares
├── modules/
│   ├── auth/        # Signup & login routes, controllers, services
│   ├── events/      # Event CRUD routes, controllers, services
│   └── bookings/    # Booking & cancellation routes, controllers, services
├── app.ts           # Express app setup
└── server.ts        # Server entry point
```

---

## License

This project is open source and available for learning and personal use.