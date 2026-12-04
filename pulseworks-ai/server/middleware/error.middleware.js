const errorHandler = (err, req, res, next) => {
  console.error("Server Error:", err);

  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      success: false,
      message: messages[0] || "Validation error.",
      errors: messages,
    });
  }

  if (err.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: "Invalid resource identifier.",
    });
  }

  if (err.code === 11000) {
    return res.status(400).json({
      success: false,
      message: "An account with this email already exists.",
    });
  }

  const statusCode = err.statusCode || 500;
  return res.status(statusCode).json({
    success: false,
    message: err.message || "Internal server error.",
  });
};

module.exports = { errorHandler };
