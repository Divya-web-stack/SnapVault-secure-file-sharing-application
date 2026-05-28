// Cleanup job for expired files
const cron = require('node-cron');
const File = require('../models/File');
const cloudinary = require('cloudinary').v2;

// Schedule to run daily at 01:00 AM
cron.schedule('0 1 * * *', async () => {
  console.log('Running cleanup of expired files...');
  try {
    const now = new Date();
    const expiredFiles = await File.find({ expiresAt: { $lte: now } });

    for (const file of expiredFiles) {
      // Delete from Cloudinary
      await cloudinary.uploader.destroy(file.cloudinaryId, { resource_type: 'raw' });
      // Remove from DB
      await file.deleteOne();
      console.log(`Deleted expired file: ${file.fileName}`);
    }
  } catch (err) {
    console.error('Error during cleanup job:', err);
  }
});

module.exports = cron;