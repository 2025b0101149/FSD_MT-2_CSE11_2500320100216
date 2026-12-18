const express = require("express");
const {
  createBooking,
  getBookings,
  getBookingById,
  getBookingsByCustomer,
  cancelBooking
} = require("../controllers/bookingController");

const router = express.Router();

router.post("/", createBooking);
router.get("/customer/:customerId", getBookingsByCustomer);
router.get("/", getBookings);
router.get("/:id", getBookingById);
router.put("/:id/cancel", cancelBooking);

module.exports = router;
