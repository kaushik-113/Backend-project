# 05 — Knowledge Graph Engine (Hard)

**Difficulty:** Hard  
**Concepts Covered:** Adjacency-list graph construction, BFS with hop levels, DFS with discovery/finish timestamps, 3-color DFS Cycle Detection returning exact `cyclePath`, Kahn's Topological Sort with tie-breaking, Reverse BFS ancestor extraction, induced prerequisite subgraph learning sequences (`completed` / `ready` / `locked`), and pre-write cycle validation.

## Files Included
- **Services:** `services/graphAlgorithms.js`, `services/dependencyService.js`, `services/graphService.js`
- **Controller:** `controllers/graphController.js`
- **Routes:** `routes/graphRoutes.js`
- **Tests:** `tests/graph.test.js`

## Key Endpoints
- `GET /api/graph/:mindMapId/bfs`
- `GET /api/graph/:mindMapId/dfs`
- `GET /api/graph/:mindMapId/cycles`
- `GET /api/graph/:mindMapId/topological-sort`
- `GET /api/graph/:mindMapId/learning-sequence`
- `GET /api/graph/:mindMapId/dependencies/:nodeId`
- `GET /api/graph/:mindMapId/related/:nodeId`
- `POST /api/graph/:mindMapId/validate-prerequisite`
