# 02 — Subjects, Mind Maps, Nodes & Connections (Easy–Medium)

**Difficulty:** Easy–Medium  
**Concepts Covered:** Multi-collection MongoDB schema design (referencing vs. embedding), compound unique indexes, Mongoose `pre('validate')` hooks (self-loop rejection), search/filter/sort/pagination, and cascading deletes across related collections.

## Files Included
- **Models:** `models/Subject.js`, `models/MindMap.js`, `models/Node.js`, `models/Connection.js`
- **Controllers:** `controllers/subjectController.js`, `controllers/mindmapController.js`, `controllers/nodeController.js`, `controllers/connectionController.js`
- **Routes:** `routes/subjectRoutes.js`, `routes/mindmapRoutes.js`, `routes/nodeRoutes.js`, `routes/connectionRoutes.js`
- **Tests:** `tests/mindmap.test.js`

## Key Endpoints
- `/api/subjects` — `GET /`, `GET /:id`, `POST /`, `PUT /:id`, `DELETE /:id`
- `/api/mindmaps` — `POST /`, `GET /`, `GET /:id`, `PUT /:id`, `DELETE /:id`
- `/api/nodes` — `POST /`, `GET /mindmap/:mindMapId`, `GET /:id`, `PUT /:id`, `DELETE /:id`
- `/api/connections` — `POST /`, `GET /mindmap/:mindMapId`, `DELETE /:id`
