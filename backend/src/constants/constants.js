// Centralized constants for the backend
module.exports = {
  // Allowed MIME types for file uploads
  ALLOWED_MIME_TYPES: [
    'image/jpeg',
    'image/png',
    'image/gif',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ],
  // Max file size (10 MB)
  MAX_FILE_SIZE: 10 * 1024 * 1024,
  // Default token length for share links
  SHARE_TOKEN_BYTES: 16
};