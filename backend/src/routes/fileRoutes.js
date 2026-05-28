// File Routes
const express = require('express');
const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const authMiddleware = require('../middlewares/authMiddleware');
const FileController = require('../controllers/FileController');

const router = express.Router();

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || 'your-cloud-name',
  api_key: process.env.CLOUDINARY_API_KEY || 'your-api-key',
  api_secret: process.env.CLOUDINARY_API_SECRET || 'your-api-secret'
});

// Configure Multer for memory storage
const path = require('path');
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    // Accept only allowed MIME types defined in constants
    const { ALLOWED_MIME_TYPES, MAX_FILE_SIZE } = require('../constants/constants');
    if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      return cb(new Error('Invalid file type'));
    }
    if (file.size > MAX_FILE_SIZE) {
      return cb(new Error('File too large'));
    }
    cb(null, true);
  }
});

// File upload route
router.post('/upload', authMiddleware, upload.single('file'), FileController.uploadFile);

// Get all files
router.get('/', authMiddleware, FileController.getFiles);

// Download original file
router.get('/:id/download', authMiddleware, FileController.downloadFile);

// Get single file
router.get('/:id', authMiddleware, FileController.getFile);

// Delete file
router.delete('/:id', authMiddleware, FileController.deleteFile);

// Generate share link
router.post('/:id/share', authMiddleware, FileController.generateShareLink);

// Update share controls for a file
router.patch('/:id/share-settings', authMiddleware, FileController.updateShareSettings);

// Public file sharing endpoints
router.get('/share/:token', FileController.getSharedFileMetadata);
router.post('/share/:token/download', FileController.downloadSharedFile);

module.exports = router;
