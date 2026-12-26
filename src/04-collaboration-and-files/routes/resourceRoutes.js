const express = require('express');
const resourceController = require('../controllers/resourceController');
const authMiddleware = require('../../01-auth-and-users/middleware/authMiddleware');
const { uploadSingleResource } = require('../middleware/uploadMiddleware');
const { validateObjectIdParam } = require('../../01-auth-and-users/middleware/validationMiddleware');

const router = express.Router();

router.use(authMiddleware);

router.post('/', uploadSingleResource, resourceController.uploadResource);
router.get('/mindmap/:mindMapId', validateObjectIdParam('mindMapId'), resourceController.getResourcesByMindMap);
router.get('/:id/download', validateObjectIdParam('id'), resourceController.downloadResource);
router.delete('/:id', validateObjectIdParam('id'), resourceController.deleteResource);

module.exports = router;
