const express = require('express');
const analyticsController = require('../controllers/analyticsController');
const authMiddleware = require('../../01-auth-and-users/middleware/authMiddleware');
const { validateObjectIdParam } = require('../../01-auth-and-users/middleware/validationMiddleware');

const router = express.Router();

router.use(authMiddleware);

router.get('/overview', analyticsController.getOverview);
router.get('/subjects', analyticsController.getSubjectReports);
router.get('/recommendations/:mindMapId', validateObjectIdParam('mindMapId'), analyticsController.getMapRecommendations);
router.get('/mindmap/:mindMapId', validateObjectIdParam('mindMapId'), analyticsController.getMindMapAnalytics);

module.exports = router;
