const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal server error";
  let errors = null;

  // Mongoose ValidationError -> 400
  if (err.name === "ValidationError") {
    statusCode = 400;
    const messages = Object.values(err.errors).map((e) => e.message);
    message = messages.join("; ");
    errors = messages;
  }
  // Mongoose Duplicate Key Error (11000) -> 409
  else if (err.code === 11000) {
    statusCode = 409;
    const duplicateFields = Object.keys(err.keyValue || {});
    message =
      duplicateFields.length > 0
        ? `Duplicate value for field(s): ${duplicateFields.join(", ")}`
        : "Duplicate key error";
  }
  // Mongoose CastError -> 400
  else if (err.name === "CastError") {
    statusCode = 400;
    message = `Invalid ${err.path}: ${err.value}`;
  }

  const response = {
    success: false,
    message
  };

  if (errors) {
    response.errors = errors;
  }

  res.status(statusCode).json(response);
};

module.exports = errorHandler;
