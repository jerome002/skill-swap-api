/**
 * Global Error Handling Middleware
 * Catches all errors thrown in the app and sends a clean JSON response
 */
export const errorHandler = (err, req, res, next) => {
  // Log the error for the developer (you!)
  console.error("Error 🚩:", err.message);

  // Default status and message
  let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  let message = err.message;

  // Handle Multer specific errors (like the "Not an image" one)
  if (err.name === 'MulterError' || err.message.includes('upload')) {
    statusCode = 400;
  }

  // Handle Mongoose Validation errors (e.g., missing required fields)
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors).map(val => val.message).join(', ');
  }

  // Handle Mongoose Duplicate Key (e.g., email already exists)
  if (err.code === 11000) {
    statusCode = 400;
    message = "Duplicate field value entered. Please use another value.";
  }

  res.status(statusCode).json({
    status: "error",
    message: message,
    // Only show the stack trace if you're in development mode
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
};