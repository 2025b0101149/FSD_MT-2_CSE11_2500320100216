# Hotel Room Booking Management System

A Node.js, Express.js and MongoDB REST API for hotel room and customer management.

## Technologies

- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- dotenv

## Project Structure

```text
Hotel-Room-Booking/
├── backend/
│   ├── config/db.js
│   ├── models/
│   │   ├── Room.js
│   │   ├── Customer.js
│   │   └── Booking.js
│   ├── controllers/
│   │   ├── roomController.js
│   │   ├── customerController.js
│   │   └── bookingController.js
│   ├── routes/
│   │   ├── roomRoutes.js
│   │   ├── customerRoutes.js
│   │   └── bookingRoutes.js
│   ├── middleware/errorMiddleware.js
│   ├── .env
│   ├── .gitignore
│   ├── package.json
│   └── server.js
└── README.md
```

## Installation

```powershell
cd Hotel-Room-Booking\backend
npm install
```

Create a MongoDB Atlas cluster and database user. In `backend/.env`, set:

```text
PORT=3000
MONGO_URI=your_mongodb_atlas_connection_string
```

Do not commit the real connection string.

## Start the Backend

```powershell
npm start
```

For automatic restarts:

```powershell
npm run dev
```

The API runs at `http://localhost:3000`.

## API Endpoints

### Rooms

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/rooms` | Add room |
| GET | `/api/rooms` | Get all rooms |
| GET | `/api/rooms/:id` | Get room by ID |
| PUT | `/api/rooms/:id` | Update room |
| DELETE | `/api/rooms/:id` | Delete room |

### Customers

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/customers` | Register customer |
| GET | `/api/customers` | Get all customers |
| GET | `/api/customers/:id` | Get customer by ID |
| PUT | `/api/customers/:id` | Update customer |
| DELETE | `/api/customers/:id` | Delete customer |

### Bookings

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/bookings` | Create booking |
| GET | `/api/bookings` | Get all bookings |
| GET | `/api/bookings/:id` | Get booking by ID |
| GET | `/api/bookings/customer/:customerId` | Get bookings by customer |
| PUT | `/api/bookings/:id/cancel` | Cancel booking |

## Sample JSON Requests

### Add Room

```json
{
  "roomNumber": "101",
  "roomType": "Deluxe",
  "pricePerNight": 3500,
  "capacity": 3,
  "amenities": ["Wi-Fi", "Air Conditioning", "TV"],
  "status": "Available"
}
```

### Register Customer

```json
{
  "customerName": "Rahul Sharma",
  "email": "rahul@example.com",
  "phone": "+919876543210",
  "address": "Ghaziabad, Uttar Pradesh",
  "idProofType": "Aadhaar"
}
```

### Update Customer

```json
{
  "address": "New Delhi",
  "phone": "9876543210"
}
```

### Create Booking

The total amount is calculated by the backend from the room price and booking duration.

```json
{
  "customerId": "CUSTOMER_OBJECT_ID",
  "roomId": "ROOM_OBJECT_ID",
  "checkInDate": "2026-12-20",
  "checkOutDate": "2026-12-23",
  "numberOfGuests": 2
}
```

Create example: three nights from 20 December to 23 December. The room must exist, belong to an available room, have sufficient capacity, and not overlap a confirmed booking.

Cancel example:

```text
PUT http://localhost:3000/api/bookings/BOOKING_OBJECT_ID/cancel
```

## Postman Testing

1. Set the base URL to `http://localhost:3000`.
2. Use `POST`, `GET`, `PUT`, or `DELETE` as shown above.
3. For POST and PUT requests, select **Body**, **raw**, **JSON**.
4. Copy an ObjectId from a GET response for `/:id` requests.
5. Test invalid ObjectIds and invalid field values for `400` responses.
6. Test duplicate room numbers or customer emails for `409` responses.
7. Test an unknown valid ObjectId for `404` responses.

Success responses normally use `200` or `201`; errors use a JSON object with `success: false` and `message`.
