// File Service
const File = require('../models/File');
const cloudinary = require('cloudinary').v2;
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const path = require('path');

const fileService = {}

const toBoolean = (value) => value === true || value === 'true' || value === 'on' || value === '1';

const parsePositiveInteger = (value, fieldName) => {
  if (value === undefined || value === null || value === '') return undefined;

  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new Error(`${fieldName} must be a positive whole number`);
  }

  return parsed;
};

const buildShareSettings = async (settings = {}) => {
  const passwordRequired = toBoolean(settings.passwordRequired);
  const expiresEnabled = toBoolean(settings.expiresEnabled);
  const maxDownloadsEnabled = toBoolean(settings.maxDownloadsEnabled);

  const shareSettings = {
    password: undefined,
    expiresAt: undefined,
    maxDownloads: undefined
  };

  if (passwordRequired) {
    if (!settings.password || String(settings.password).trim().length < 4) {
      throw new Error('Password must be at least 4 characters long');
    }
    shareSettings.password = await bcrypt.hash(String(settings.password), 10);
  }

  if (expiresEnabled) {
    const expiresInHours = parsePositiveInteger(settings.expiresInHours || 48, 'Expiry time');
    shareSettings.expiresAt = new Date(Date.now() + expiresInHours * 60 * 60 * 1000);
  }

  if (maxDownloadsEnabled) {
    shareSettings.maxDownloads = parsePositiveInteger(settings.maxDownloads, 'Max downloads');
  }

  return shareSettings;
};

fileService.uploadFile = async (userId, file, settings = {}) => {
  try {
    const originalFileName = path.basename(file.originalname);

    const uploadToCloudinary = () => {
      return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            folder: `snapvault/${userId}`,
            resource_type: 'raw'
          },
          (error, result) => {
            if (error) return reject(error);
            resolve(result);
          }
        );
        stream.end(file.buffer);
      });
    };

    const result = await uploadToCloudinary();
    const shareSettings = await buildShareSettings(settings);

    const fileRecord = new File({
      userId,
      fileName: originalFileName,
      originalFileName,
      fileUrl: result.secure_url,
      cloudinaryId: result.public_id,
      fileSize: file.size,
      fileType: file.mimetype,
      ...shareSettings
    });

    await fileRecord.save();

    return fileRecord;
  } catch (err) {
    throw new Error(`File upload failed: ${err.message}`);
  }
};

fileService.deleteFile = async (fileId) => {
  try {
    const file = await File.findOne({ _id: fileId });
    if (!file) throw new Error('File not found');

    await cloudinary.uploader.destroy(file.cloudinaryId, { resource_type: 'raw' });
    await file.deleteOne();
  } catch (err) {
    throw new Error(`File deletion failed: ${err.message}`);
  }
};

fileService.updateShareSettings = async (fileId, userId, settings = {}) => {
  const file = await File.findOne({ _id: fileId, userId });
  if (!file) throw new Error('File not found');

  const shareSettings = await buildShareSettings(settings);
  file.password = shareSettings.password;
  file.expiresAt = shareSettings.expiresAt;
  file.maxDownloads = shareSettings.maxDownloads;
  file.downloadCount = 0;

  await file.save();
  return file;
};

fileService.generateShareLink = async (fileId, userId, settings) => {
  try {
    const file = await File.findOne({ _id: fileId, userId });
    if (!file) throw new Error('File not found');

    if (settings && Object.keys(settings).length > 0) {
      const shareSettings = await buildShareSettings(settings);
      file.password = shareSettings.password;
      file.expiresAt = shareSettings.expiresAt;
      file.maxDownloads = shareSettings.maxDownloads;
      file.downloadCount = 0;
    }

    if (!file.shareToken) {
      file.shareToken = crypto.randomBytes(16).toString('hex');
    }

    await file.save();

    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    return `${frontendUrl}/share-link/${file.shareToken}`;
  } catch (err) {
    throw new Error(`Share link generation failed: ${err.message}`);
  }
};

fileService.getSharedFile = async (shareToken) => {
  const file = await File.findOne({ shareToken });
  if (!file) throw new Error('File not found or invalid link');

  // Check expiration
  if (file.expiresAt && new Date() > file.expiresAt) {
    throw new Error('This share link has expired');
  }

  // Check download limits
  if (file.maxDownloads && file.downloadCount >= file.maxDownloads) {
    throw new Error('This file has reached its maximum download limit');
  }

  return file;
};

fileService.downloadSharedFile = async (shareToken, password) => {
  const file = await File.findOne({ shareToken });
  if (!file) throw new Error('File not found or invalid link');

  // Check expiration
  if (file.expiresAt && new Date() > file.expiresAt) {
    throw new Error('This share link has expired');
  }

  // Check download limits
  if (file.maxDownloads && file.downloadCount >= file.maxDownloads) {
    throw new Error('This file has reached its maximum download limit');
  }

  // Check password if set
  if (file.password) {
    if (!password) {
      throw new Error('Password required to download this file');
    }
    const isMatch = file.password.startsWith('$2a$') || file.password.startsWith('$2b$')
      ? await bcrypt.compare(password, file.password)
      : file.password === password;

    if (!isMatch) {
      throw new Error('Incorrect password');
    }
  }

  // Increment download count
  file.downloadCount += 1;
  await file.save();

  return file;
};

module.exports = fileService;
