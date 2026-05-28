// File Validations
const Joi = require('joi');

// File type validation
const fileTypeValidation = Joi.object({
  type: Joi.string().valid('image/jpeg', 'image/png', 'image/gif', 'application/pdf').required()
});

const validateUpload = (file) => {
  return fileTypeValidation.validate({
    type: file.mimetype
  });
};

// File size validation
const fileSizeValidation = Joi.object({
  size: Joi.number().allow(''),
  max: Joi.number().allow('').max(10000000).required() // 10MB
});

const validateSize = (file) => {
  return fileSizeValidation.validate({
    size: file.size,
    max: 10000000
  });
};

module.exports = {
  validateUpload,
  validateSize,
  fileTypeValidation,
  fileSizeValidation
};