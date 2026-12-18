const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: [true, "Customer is required"]
    },
    roomId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Room",
      required: [true, "Room is required"]
    },
    checkInDate: {
      type: Date,
      required: [true, "Check-in date is required"]
    },
    checkOutDate: {
      type: Date,
      required: [true, "Check-out date is required"]
    },
    numberOfGuests: {
      type: Number,
      required: [true, "Number of guests is required"],
      min: [1, "Number of guests must be positive"]
    },
    totalAmount: {
      type: Number,
      required: [true, "Total amount is required"],
      min: [0.01, "Total amount must be positive"]
    },
    bookingStatus: {
      type: String,
      enum: {
        values: ["Confirmed", "Cancelled"],
        message: "Booking status must be Confirmed or Cancelled"
      },
      default: "Confirmed"
    },
    bookingDate: {
      type: Date,
      default: Date.now
    }
  },
  {
    versionKey: false
  }
);

module.exports = mongoose.model("Booking", bookingSchema);
