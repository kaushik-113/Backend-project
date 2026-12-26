const express = require('express');
const connectionController = require('../controllers/connectionController');
const authMiddleware = require('../../01-auth-and-users/middleware/authMiddleware');
const { validateObjectIdParam } = require('../../01-auth-and-users/middleware/validationMiddleware');

const router = express.Router();

router.use(authMiddleware);

router.post('/', connectionController.createConnection);
router.get('/mindmap/:mindMapId', validateObjectIdParam('mindMapId'), connectionController.getConnectionsByMindMap);
router.delete('/:id', validateObjectIdParam('id'), connectionController.deleteConnection);

module.exports = router;
