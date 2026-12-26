const express = require('express');

const userController = require('../controllers/userController');
const authMiddleware = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');
const {
  validateObjectIdParam,
  validateUpdateProfile,
} = require('../middleware/validationMiddleware');

const router = express.Router();

// All /api/users routes require a valid JWT
router.use(authMiddleware);

router.get('/profile', userController.getMyProfile);
router.put('/profile', validateUpdateProfile, userController.updateMyProfile);
router.get('/search', userController.searchUsers);

// Admin & account management routes
router.get('/', authorizeRoles('admin'), userController.getAllUsers);
router.get('/:id', validateObjectIdParam('id'), userController.getUserById);
router.patch('/:id/role', validateObjectIdParam('id'), authorizeRoles('admin'), userController.updateUserRole);
router.patch('/:id/status', validateObjectIdParam('id'), authorizeRoles('admin'), userController.updateUserStatus);
router.delete('/:id', validateObjectIdParam('id'), authorizeRoles('admin'), userController.deleteUser);

module.exports = router;
