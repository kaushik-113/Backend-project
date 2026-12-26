const AppError = require('../utils/AppError');
const {
  isValidObjectId,
  isValidEmail,
  validatePasswordStrength,
} = require('../utils/validators');

/**
 * Validates one or more route params as valid MongoDB ObjectIds.
 */
const validateObjectIdParam = (...paramNames) => {
  return (req, res, next) => {
    for (const name of paramNames) {
      const value = req.params[name];
      if (!isValidObjectId(value)) {
        return next(new AppError(`Invalid ${name} format`, 400));
      }
    }
    return next();
  };
};

/**
 * Helper to forward structured 422 validation errors.
 */
const failValidation = (next, errors) => {
  return next(new AppError('Validation failed', 422, errors));
};

const validateRegister = (req, res, next) => {
  const { name, email, password, role } = req.body;
  const errors = [];

  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    errors.push({ field: 'name', message: 'Name must be at least 2 characters' });
  }

  if (!isValidEmail(email)) {
    errors.push({ field: 'email', message: 'Valid email address is required' });
  }

  const pwError = validatePasswordStrength(password);
  if (pwError) {
    errors.push({ field: 'password', message: pwError });
  }

  if (role !== undefined && !['student', 'teacher'].includes(role)) {
    errors.push({
      field: 'role',
      message: 'Public registration only allows student or teacher roles',
    });
  }

  if (errors.length > 0) {
    return failValidation(next, errors);
  }
  return next();
};

const validateLogin = (req, res, next) => {
  const { email, password } = req.body;
  const errors = [];

  if (!isValidEmail(email)) {
    errors.push({ field: 'email', message: 'Valid email address is required' });
  }

  if (!password || typeof password !== 'string') {
    errors.push({ field: 'password', message: 'Password is required' });
  }

  if (errors.length > 0) {
    return failValidation(next, errors);
  }
  return next();
};

const validateChangePassword = (req, res, next) => {
  const { currentPassword, newPassword } = req.body;
  const errors = [];

  if (!currentPassword || typeof currentPassword !== 'string') {
    errors.push({ field: 'currentPassword', message: 'Current password is required' });
  }

  const pwError = validatePasswordStrength(newPassword);
  if (pwError) {
    errors.push({ field: 'newPassword', message: pwError });
  }

  if (currentPassword && newPassword && currentPassword === newPassword) {
    errors.push({
      field: 'newPassword',
      message: 'New password must be different from current password',
    });
  }

  if (errors.length > 0) {
    return failValidation(next, errors);
  }
  return next();
};

const validateUpdateProfile = (req, res, next) => {
  const { name, profile } = req.body;
  const errors = [];

  if (name !== undefined && (typeof name !== 'string' || name.trim().length < 2)) {
    errors.push({ field: 'name', message: 'Name must be at least 2 characters' });
  }

  if (profile !== undefined && (typeof profile !== 'object' || Array.isArray(profile) || profile === null)) {
    errors.push({ field: 'profile', message: 'Profile must be an object' });
  }

  if (errors.length > 0) {
    return failValidation(next, errors);
  }
  return next();
};

module.exports = {
  validateObjectIdParam,
  validateRegister,
  validateLogin,
  validateChangePassword,
  validateUpdateProfile,
};
