// Basic configuration loader
require('dotenv').config();

module.exports = {
  port: process.env.PORT || 5000,
  mongoURI: process.env.MONGODB_URI || 'mongodb://localhost:27017/snapvault',
  jwtSecret: process.env.JWT_SECRET || 'secret',
  frontendURL: process.env.FRONTEND_URL || 'http://localhost:3000',
  cloudinary: {
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME || 'your-cloud-name',
    api_key: process.env.CLOUDINARY_API_KEY || 'your-api-key',
    api_secret: process.env.CLOUDINARY_API_SECRET || 'your-api-secret'
  }
};