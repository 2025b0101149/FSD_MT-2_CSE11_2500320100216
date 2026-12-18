const mongoose = require("mongoose");

const roomSchema = new mongoose.Schema(
  {
    roomNumber: {
      type: String,
      required: [true, "Room number is required"],
      unique: true,
      trim: true
    },
    roomType: {
      type: String,
      required: [true, "Room type is required"],
      enum: {
        values: ["Single", "Double", "Deluxe"],
        message: "Room type must be Single, Double or Deluxe"
      }
    },
    pricePerNight: {
      type: Number,
      required: [true, "Price per night is required"],
      min: [0.01, "Price per night must be positive"]
    },
    capacity: {
      type: Number,
      required: [true, "Capacity is required"],
      min: [1, "Capacity must be positive"]
    },
    amenities: {
      type: [String],
      default: []
    },
    status: {
      type: String,
      required: [true, "Status is required"],
      enum: {
        values: ["Available", "Maintenance"],
        message: "Status must be Available or Maintenance"
      }
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    versionKey: false
  }
);

module.exports = mongoose.model("Room", roomSchema);
