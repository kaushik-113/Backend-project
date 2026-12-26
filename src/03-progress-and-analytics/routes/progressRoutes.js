const express = require('express');
const progressController = require('../controllers/progressController');
const authMiddleware = require('../../01-auth-and-users/middleware/authMiddleware');
const { validateObjectIdParam } = require('../../01-auth-and-users/middleware/validationMiddleware');

const router = express.Router();

router.use(authMiddleware);

router.get('/', progressController.getMyProgressList);
router.get('/:mindMapId', validateObjectIdParam('mindMapId'), progressController.getMapProgress);
router.post('/:mindMapId/complete/:nodeId', validateObjectIdParam('mindMapId', 'nodeId'), progressController.markConceptComplete);
router.delete('/:mindMapId/complete/:nodeId', validateObjectIdParam('mindMapId', 'nodeId'), progressController.unmarkConceptComplete);

module.exports = router;
