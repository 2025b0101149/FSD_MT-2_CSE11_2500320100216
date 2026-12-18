const mongoose = require("mongoose");
const Customer = require("../models/Customer");

const validateObjectId = (id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    const error = new Error("Invalid customer ID");
    error.statusCode = 400;
    throw error;
  }
};

const handleDuplicateError = (error) => {
  if (error.code === 11000) {
    const duplicateError = new Error("Email already exists");
    duplicateError.statusCode = 409;
    return duplicateError;
  }
  return error;
};

exports.createCustomer = async (req, res, next) => {
  try {
    const customer = await Customer.create(req.body);
    res.status(201).json({
      success: true,
      message: "Customer registered successfully",
      data: customer
    });
  } catch (error) {
    next(handleDuplicateError(error));
  }
};

exports.getCustomers = async (req, res, next) => {
  try {
    const customers = await Customer.find();
    res.status(200).json({
      success: true,
      count: customers.length,
      data: customers
    });
  } catch (error) {
    next(error);
  }
};

exports.getCustomerById = async (req, res, next) => {
  try {
    validateObjectId(req.params.id);
    const customer = await Customer.findById(req.params.id);

    if (!customer) {
      const error = new Error("Customer not found");
      error.statusCode = 404;
      throw error;
    }

    res.status(200).json({
      success: true,
      data: customer
    });
  } catch (error) {
    next(error);
  }
};

exports.updateCustomer = async (req, res, next) => {
  try {
    validateObjectId(req.params.id);
    const customer = await Customer.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    if (!customer) {
      const error = new Error("Customer not found");
      error.statusCode = 404;
      throw error;
    }

    res.status(200).json({
      success: true,
      message: "Customer updated successfully",
      data: customer
    });
  } catch (error) {
    next(handleDuplicateError(error));
  }
};

exports.deleteCustomer = async (req, res, next) => {
  try {
    validateObjectId(req.params.id);

    if (mongoose.models.Booking) {
      const existingBooking = await mongoose.models.Booking.findOne({
        customerId: req.params.id
      });

      if (existingBooking) {
        const error = new Error("Customer cannot be deleted because associated bookings exist");
        error.statusCode = 409;
        throw error;
      }
    }

    const customer = await Customer.findByIdAndDelete(req.params.id);

    if (!customer) {
      const error = new Error("Customer not found");
      error.statusCode = 404;
      throw error;
    }

    res.status(200).json({
      success: true,
      message: "Customer deleted successfully"
    });
  } catch (error) {
    next(error);
  }
};
