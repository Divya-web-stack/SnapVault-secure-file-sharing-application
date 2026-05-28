// File Controller
const https = require('https');
const File = require('../models/File');
const fileService = require('../services/FileService');

const getDownloadFileName = (file) => file.originalFileName || file.fileName || 'download';

const encodeContentDisposition = (fileName) => {
  const fallbackName = fileName.replace(/[^\x20-\x7E]/g, '_').replace(/["\\]/g, '');
  return `attachment; filename="${fallbackName}"; filename*=UTF-8''${encodeURIComponent(fileName)}`;
};

const streamRemoteFile = (file, res) => {
  const fileName = getDownloadFileName(file);

  return new Promise((resolve, reject) => {
    const request = https.get(file.fileUrl, (remoteResponse) => {
      if (remoteResponse.statusCode < 200 || remoteResponse.statusCode >= 300) {
        remoteResponse.resume();
        reject(new Error('Unable to fetch file from storage'));
        return;
      }

      res.setHeader('Content-Type', file.fileType || remoteResponse.headers['content-type'] || 'application/octet-stream');
      res.setHeader('Content-Disposition', encodeContentDisposition(fileName));
      res.setHeader('X-Original-Filename', encodeURIComponent(fileName));

      if (remoteResponse.headers['content-length']) {
        res.setHeader('Content-Length', remoteResponse.headers['content-length']);
      }

      remoteResponse.pipe(res);
      remoteResponse.on('end', resolve);
    });

    request.on('error', reject);
  });
};

exports.uploadFile = async (req, res) => {
  try {
    const fileRecord = await fileService.uploadFile(req.userId, req.file, req.body);

    res.status(201).json({
      _id: fileRecord._id,
      fileName: fileRecord.fileName,
      originalFileName: fileRecord.originalFileName,
      fileUrl: fileRecord.fileUrl,
      fileSize: fileRecord.fileSize,
      fileType: fileRecord.fileType,
      isPasswordProtected: !!fileRecord.password,
      expiresAt: fileRecord.expiresAt,
      maxDownloads: fileRecord.maxDownloads,
      downloadCount: fileRecord.downloadCount,
      createdAt: fileRecord.createdAt
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getFiles = async (req, res) => {
  try {
    const files = await File.find({ userId: req.userId });
    res.json(files.map((file) => {
      const fileObject = file.toObject();
      fileObject.isPasswordProtected = !!fileObject.password;
      delete fileObject.password;
      return fileObject;
    }));
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getFile = async (req, res) => {
  try {
    const file = await File.findOne({
      _id: req.params.id,
      userId: req.userId
    });

    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }

    const fileObject = file.toObject();
    fileObject.isPasswordProtected = !!fileObject.password;
    delete fileObject.password;
    res.json(fileObject);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.deleteFile = async (req, res) => {
  try {
    await fileService.deleteFile(req.params.id);
    res.json({ message: 'File deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.downloadFile = async (req, res) => {
  try {
    const file = await File.findOne({
      _id: req.params.id,
      userId: req.userId
    });

    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }

    await streamRemoteFile(file, res);
  } catch (err) {
    if (!res.headersSent) {
      res.status(500).json({ message: err.message });
    }
  }
};

exports.generateShareLink = async (req, res) => {
  try {
    const shareUrl = await fileService.generateShareLink(req.params.id, req.userId, req.body);
    res.json({ shareUrl });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateShareSettings = async (req, res) => {
  try {
    const file = await fileService.updateShareSettings(req.params.id, req.userId, req.body);
    res.json({
      _id: file._id,
      fileName: file.fileName,
      originalFileName: file.originalFileName || file.fileName,
      isPasswordProtected: !!file.password,
      expiresAt: file.expiresAt,
      maxDownloads: file.maxDownloads,
      downloadCount: file.downloadCount
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.getSharedFileMetadata = async (req, res) => {
  try {
    const file = await fileService.getSharedFile(req.params.token);
    res.json({
      fileName: file.fileName,
      originalFileName: file.originalFileName || file.fileName,
      fileSize: file.fileSize,
      fileType: file.fileType,
      isPasswordProtected: !!file.password,
      expiresAt: file.expiresAt,
      downloadCount: file.downloadCount,
      maxDownloads: file.maxDownloads
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.downloadSharedFile = async (req, res) => {
  try {
    const { password } = req.body;
    const file = await fileService.downloadSharedFile(req.params.token, password);
    await streamRemoteFile(file, res);
  } catch (err) {
    if (!res.headersSent) {
      res.status(400).json({ message: err.message });
    }
  }
};
