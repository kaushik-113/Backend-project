const mongoose = require('mongoose');

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

const isValidObjectId = (value) => {
  if (!value || typeof value !== 'string') return false;
  return mongoose.Types.ObjectId.isValid(value) && new mongoose.Types.ObjectId(value).toString() === value;
};

const isValidEmail = (email) => {
  return typeof email === 'string' && EMAIL_REGEX.test(email.trim());
};

/**
 * Enforces minimum password complexity:
 * - At least 8 characters
 * - At least 1 uppercase letter, 1 lowercase letter, and 1 digit
 */
const validatePasswordStrength = (password) => {
  if (typeof password !== 'string' || password.length < 8) {
    return 'Password must be at least 8 characters long';
  }
  if (!/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/\d/.test(password)) {
    return 'Password must include uppercase, lowercase, and numeric characters';
  }
  return null;
};

/**
 * Normalizes pagination query parameters safely across all list endpoints.
 */
const sanitizePagination = (query = {}) => {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || 10));
  const skip = (page - 1) * limit;
  return { page, limit, skip };
};

module.exports = {
  isValidObjectId,
  isValidEmail,
  validatePasswordStrength,
  sanitizePagination,
};
