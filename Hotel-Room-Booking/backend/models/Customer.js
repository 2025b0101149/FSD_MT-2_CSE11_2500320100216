const mongoose = require("mongoose");

const customerSchema = new mongoose.Schema(
  {
    customerName: {
      type: String,
      required: [true, "Customer name is required"],
      trim: true
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please enter a valid email address"]
    },
    phone: {
      type: String,
      required: [true, "Phone is required"],
      trim: true,
      match: [/^\+?[0-9]{7,15}$/, "Please enter a valid phone number"]
    },
    address: {
      type: String,
      required: [true, "Address is required"],
      trim: true
    },
    idProofType: {
      type: String,
      required: [true, "ID proof type is required"],
      enum: {
        values: ["Aadhaar", "Passport", "Driving Licence"],
        message: "ID proof type must be Aadhaar, Passport or Driving Licence"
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

module.exports = mongoose.model("Customer", customerSchema);
