const mongoose = require("mongoose");
const Room = require("../models/Room");

const validateObjectId = (id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    const error = new Error("Invalid room ID");
    error.statusCode = 400;
    throw error;
  }
};

const handleDuplicateError = (error) => {
  if (error.code === 11000) {
    const duplicateError = new Error("Room number already exists");
    duplicateError.statusCode = 409;
    return duplicateError;
  }
  return error;
};

exports.createRoom = async (req, res, next) => {
  try {
    const room = await Room.create(req.body);
    res.status(201).json({
      success: true,
      message: "Room created successfully",
      data: room
    });
  } catch (error) {
    next(handleDuplicateError(error));
  }
};

exports.getAllRooms = async (req, res, next) => {
  try {
    const rooms = await Room.find();
    res.status(200).json({
      success: true,
      count: rooms.length,
      data: rooms
    });
  } catch (error) {
    next(error);
  }
};

exports.getRooms = exports.getAllRooms;

exports.getRoomById = async (req, res, next) => {
  try {
    validateObjectId(req.params.id);
    const room = await Room.findById(req.params.id);

    if (!room) {
      const error = new Error("Room not found");
      error.statusCode = 404;
      throw error;
    }

    res.status(200).json({
      success: true,
      data: room
    });
  } catch (error) {
    next(error);
  }
};

exports.updateRoom = async (req, res, next) => {
  try {
    validateObjectId(req.params.id);
    const room = await Room.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    if (!room) {
      const error = new Error("Room not found");
      error.statusCode = 404;
      throw error;
    }

    res.status(200).json({
      success: true,
      message: "Room updated successfully",
      data: room
    });
  } catch (error) {
    next(handleDuplicateError(error));
  }
};

exports.deleteRoom = async (req, res, next) => {
  try {
    validateObjectId(req.params.id);

    if (mongoose.models.Booking) {
      const existingBooking = await mongoose.models.Booking.findOne({
        roomId: req.params.id
      });

      if (existingBooking) {
        const error = new Error("Room cannot be deleted because associated bookings exist");
        error.statusCode = 409;
        throw error;
      }
    }

    const room = await Room.findByIdAndDelete(req.params.id);

    if (!room) {
      const error = new Error("Room not found");
      error.statusCode = 404;
      throw error;
    }

    res.status(200).json({
      success: true,
      message: "Room deleted successfully"
    });
  } catch (error) {
    next(error);
  }
};
