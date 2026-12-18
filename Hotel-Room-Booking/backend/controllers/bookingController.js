const mongoose = require("mongoose");
const Booking = require("../models/Booking");
const Customer = require("../models/Customer");
const Room = require("../models/Room");

const validateObjectId = (id, fieldName) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    const error = new Error(`Invalid ${fieldName}`);
    error.statusCode = 400;
    throw error;
  }
};

const validateBookingDates = (checkInDate, checkOutDate) => {
  const checkIn = new Date(checkInDate);
  const checkOut = new Date(checkOutDate);

  if (Number.isNaN(checkIn.getTime()) || Number.isNaN(checkOut.getTime())) {
    const error = new Error("Invalid check-in or check-out date");
    error.statusCode = 400;
    throw error;
  }

  if (checkIn >= checkOut) {
    const error = new Error("Check-in date must be before check-out date");
    error.statusCode = 400;
    throw error;
  }

  return { checkIn, checkOut };
};

const calculateTotalAmount = (checkIn, checkOut, pricePerNight) => {
  const millisecondsPerNight = 24 * 60 * 60 * 1000;
  const checkInUtcDay = Date.UTC(
    checkIn.getUTCFullYear(),
    checkIn.getUTCMonth(),
    checkIn.getUTCDate()
  );
  const checkOutUtcDay = Date.UTC(
    checkOut.getUTCFullYear(),
    checkOut.getUTCMonth(),
    checkOut.getUTCDate()
  );
  const numberOfNights = Math.max(
    1,
    Math.ceil((checkOutUtcDay - checkInUtcDay) / millisecondsPerNight)
  );
  return pricePerNight * numberOfNights;
};

exports.createBooking = async (req, res, next) => {
  try {
    const { customerId, roomId, checkInDate, checkOutDate, numberOfGuests } = req.body;

    validateObjectId(customerId, "customer ID");
    validateObjectId(roomId, "room ID");
    const { checkIn, checkOut } = validateBookingDates(checkInDate, checkOutDate);

    if (numberOfGuests === undefined || Number(numberOfGuests) <= 0) {
      const error = new Error("Number of guests must be positive");
      error.statusCode = 400;
      throw error;
    }

    const customer = await Customer.findById(customerId);
    if (!customer) {
      const error = new Error("Customer not found");
      error.statusCode = 404;
      throw error;
    }

    const room = await Room.findById(roomId);
    if (!room) {
      const error = new Error("Room not found");
      error.statusCode = 404;
      throw error;
    }

    if (room.status !== "Available") {
      const error = new Error("Room is not available");
      error.statusCode = 409;
      throw error;
    }

    if (Number(numberOfGuests) > room.capacity) {
      const error = new Error("Number of guests exceeds room capacity");
      error.statusCode = 400;
      throw error;
    }

    const overlappingBooking = await Booking.findOne({
      roomId,
      bookingStatus: "Confirmed",
      checkInDate: { $lt: checkOut },
      checkOutDate: { $gt: checkIn }
    });

    if (overlappingBooking) {
      const error = new Error("Room is already booked for the selected dates");
      error.statusCode = 409;
      throw error;
    }

    const totalAmount = calculateTotalAmount(checkIn, checkOut, room.pricePerNight);
    const booking = await Booking.create({
      customerId,
      roomId,
      checkInDate: checkIn,
      checkOutDate: checkOut,
      numberOfGuests,
      totalAmount
    });

    res.status(201).json({
      success: true,
      message: "Booking created successfully",
      data: booking
    });
  } catch (error) {
    next(error);
  }
};

exports.getBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find()
      .populate("customerId")
      .populate("roomId");

    res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings
    });
  } catch (error) {
    next(error);
  }
};

exports.getBookingById = async (req, res, next) => {
  try {
    validateObjectId(req.params.id, "booking ID");
    const booking = await Booking.findById(req.params.id)
      .populate("customerId")
      .populate("roomId");

    if (!booking) {
      const error = new Error("Booking not found");
      error.statusCode = 404;
      throw error;
    }

    res.status(200).json({
      success: true,
      data: booking
    });
  } catch (error) {
    next(error);
  }
};

exports.getBookingsByCustomer = async (req, res, next) => {
  try {
    validateObjectId(req.params.customerId, "customer ID");
    const customer = await Customer.findById(req.params.customerId);

    if (!customer) {
      const error = new Error("Customer not found");
      error.statusCode = 404;
      throw error;
    }

    const bookings = await Booking.find({ customerId: req.params.customerId })
      .populate("customerId")
      .populate("roomId");

    res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings
    });
  } catch (error) {
    next(error);
  }
};

exports.cancelBooking = async (req, res, next) => {
  try {
    validateObjectId(req.params.id, "booking ID");
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      const error = new Error("Booking not found");
      error.statusCode = 404;
      throw error;
    }

    if (booking.bookingStatus === "Cancelled") {
      const error = new Error("Booking is already cancelled");
      error.statusCode = 409;
      throw error;
    }

    booking.bookingStatus = "Cancelled";
    await booking.save();

    res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data: booking
    });
  } catch (error) {
    next(error);
  }
};
