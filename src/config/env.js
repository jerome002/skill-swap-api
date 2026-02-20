import dotenv from "dotenv";

dotenv.config();

export const env = {
  // Server & DB
  PORT: process.env.PORT || 5000,
  MONGO_URI: process.env.MONGO_URI,
  
  // Security
  JWT_SECRET: process.env.JWT_SECRET,

  // Cloudinary (Added these to match your new account)
  CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME,
  CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY,
  CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET,

  // Client URL (For CORS)
  CLIENT_URL: process.env.CLIENT_URL || "http://localhost:5173"
};