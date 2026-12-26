# 04 — Collaboration, Versioning, File Uploads & Streams (Medium–Hard)

**Difficulty:** Medium–Hard  
**Concepts Covered:** Resource-level RBAC (`owner > editor > viewer`), audit logging (`ActivityLog`), immutable Snapshot Pattern (`Version`), Multer upload validation + UUID filenames, Node.js `Buffer` SHA-256 checksums, `fs.createReadStream` file downloads, and NDJSON export streaming (`Readable` + `Transform` + `stream.pipeline`).

## Files Included
- **Models:** `models/Comment.js`, `models/Resource.js`, `models/Version.js`, `models/ActivityLog.js`
- **Middleware:** `middleware/uploadMiddleware.js`
- **Services:** `services/collaborationService.js`, `services/fileService.js`
- **Utils:** `utils/activityLogger.js`
- **Controllers:** `controllers/collaborationController.js`, `controllers/commentController.js`, `controllers/versionController.js`, `controllers/resourceController.js`
- **Routes:** `routes/collaborationRoutes.js`, `routes/commentRoutes.js`, `routes/versionRoutes.js`, `routes/resourceRoutes.js`
- **Uploads:** `uploads/.gitkeep`
- **Tests:** `tests/collaboration.test.js`

## Key Endpoints
- `/api/collaboration` — `GET/POST /:mindMapId/collaborators`, `PATCH/DELETE /:mindMapId/collaborators/:userId`, `GET /:mindMapId/activity`, `GET /:mindMapId/export`
- `/api/comments` — `POST /`, `GET /mindmap/:mindMapId`, `DELETE /:id`
- `/api/versions` — `POST /:mindMapId`, `GET /:mindMapId`, `POST /:mindMapId/restore/:versionId`
- `/api/resources` — `POST /`, `GET /mindmap/:mindMapId`, `GET /:id/download`, `DELETE /:id`
