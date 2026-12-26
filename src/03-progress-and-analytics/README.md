# 03 — Learning Progress, Analytics & Recommendations (Medium)

**Difficulty:** Medium  
**Concepts Covered:** Compound unique tracking index (`{ userId, mindMapId }`), multi-stage MongoDB Aggregation Pipelines (`$match`, `$lookup`, `$unwind`, `$group`, `$project`, `$round`), and deterministic rule-based recommendations combining completion state with prerequisite dependencies.

## Files Included
- **Model:** `models/LearningProgress.js`
- **Services:** `services/analyticsService.js`, `services/recommendationService.js`
- **Controllers:** `controllers/progressController.js`, `controllers/analyticsController.js`
- **Routes:** `routes/progressRoutes.js`, `routes/analyticsRoutes.js`
- **Tests:** `tests/analytics.test.js`

## Key Endpoints
- `/api/progress` — `GET /`, `GET /:mindMapId`, `POST /:mindMapId/complete/:nodeId`, `DELETE /:mindMapId/complete/:nodeId`
- `/api/analytics` — `GET /overview`, `GET /subjects`, `GET /recommendations/:mindMapId`, `GET /mindmap/:mindMapId`
