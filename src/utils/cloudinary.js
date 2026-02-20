// Change this line:
// import { v2 as cloudinary } from "cloudinary"; 

// To this (import your configured instance):
import cloudinary from "../config/cloudinary.js"; 

/**
 * Uploads a file buffer to Cloudinary using the pre-configured instance
 */
export const uploadToCloudinary = async (fileBuffer, folder = "skillswap/profiles") => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        transformation: [
          { width: 500, height: 500, crop: "fill", gravity: "face" }
        ]
      },
      (error, result) => {
        if (error) {
          console.error("Cloudinary Upload Error:", error);
          return reject(error);
        }
        resolve(result);
      }
    );
    
    // This sends the buffer to Cloudinary
    uploadStream.end(fileBuffer);
  });
};